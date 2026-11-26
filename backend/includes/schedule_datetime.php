<?php
/**
 * Class Schedule DateTime & 24-Hour Reminder Window Engine
 *
 * Ensures class reminders only surface within 24 hours prior to the scheduled
 * class start datetime, remain visible while the class is in progress, and
 * automatically clear once the scheduled end datetime has passed until 24 hours
 * before the next scheduled occurrence.
 */

if (!function_exists('parseScheduleClockTime')) {
    function parseScheduleClockTime(?string $timeStr, int $fallbackHour = 9, int $fallbackMin = 0): array {
        if (!$timeStr || !trim($timeStr)) {
            return [$fallbackHour, $fallbackMin];
        }
        if (preg_match('/^\s*(\d{1,2})(?::(\d{2}))?(?::\d{2})?\s*([AaPp][Mm])?\s*$/', trim($timeStr), $m)) {
            $hour = (int)$m[1];
            $min  = isset($m[2]) && $m[2] !== '' ? (int)$m[2] : 0;
            $ampm = isset($m[3]) ? strtoupper($m[3]) : '';

            if ($ampm === 'PM' && $hour < 12) {
                $hour += 12;
            } elseif ($ampm === 'AM' && $hour === 12) {
                $hour = 0;
            }
            $hour = max(0, min(23, $hour));
            $min  = max(0, min(59, $min));
            return [$hour, $min];
        }
        return [$fallbackHour, $fallbackMin];
    }
}

if (!function_exists('computeScheduleDateTimeWindow')) {
    function computeScheduleDateTimeWindow(array $schedule, ?DateTimeInterface $referenceNow = null): array {
        $tzName = getenv('APP_TIMEZONE') ?: 'Africa/Lagos';
        try {
            $tz = new DateTimeZone($tzName);
        } catch (Exception $e) {
            $tz = new DateTimeZone('UTC');
        }

        $now = $referenceNow
            ? DateTimeImmutable::createFromInterface($referenceNow)->setTimezone($tz)
            : new DateTimeImmutable('now', $tz);

        $dowMap = [
            'sunday'    => 0,
            'monday'    => 1,
            'tuesday'   => 2,
            'wednesday' => 3,
            'thursday'  => 4,
            'friday'    => 5,
            'saturday'  => 6,
        ];

        $dayRaw    = strtolower(trim((string)($schedule['day_of_week'] ?? 'monday')));
        $targetDow = $dowMap[$dayRaw] ?? 1;

        [$startH, $startM] = parseScheduleClockTime($schedule['start_time'] ?? '09:00 AM', 9, 0);
        [$endH, $endM]     = parseScheduleClockTime($schedule['end_time'] ?? '', ($startH + 1) % 24, $startM);

        $startDt = null;
        $endDt   = null;

        // Check if an explicit future notification_date matches a still-upcoming session
        $notifDate = trim((string)($schedule['notification_date'] ?? ''));
        if ($notifDate !== '' && preg_match('/^\d{4}-\d{2}-\d{2}$/', $notifDate)) {
            try {
                $candBase  = new DateTimeImmutable($notifDate . ' 00:00:00', $tz);
                if ((int)$candBase->format('w') === $targetDow) {
                    $candStart = $candBase->setTime($startH, $startM, 0);
                    $candEnd   = $candBase->setTime($endH, $endM, 0);
                    if ($candEnd <= $candStart) {
                        $candEnd = $candStart->modify('+60 minutes');
                    }
                    if ($candEnd > $now) {
                        $startDt = $candStart;
                        $endDt   = $candEnd;
                    }
                }
            } catch (Exception $e) {
                // Fall back to weekly day_of_week calculation
            }
        }

        // Compute earliest weekly occurrence whose end datetime has not yet passed
        if (!$startDt || !$endDt) {
            $todayMidnight = $now->setTime(0, 0, 0);
            for ($offset = 0; $offset <= 7; $offset++) {
                $candDate = $offset === 0 ? $todayMidnight : $todayMidnight->modify("+{$offset} days");
                if ((int)$candDate->format('w') !== $targetDow) {
                    continue;
                }
                $candStart = $candDate->setTime($startH, $startM, 0);
                $candEnd   = $candDate->setTime($endH, $endM, 0);
                if ($candEnd <= $candStart) {
                    $candEnd = $candStart->modify('+60 minutes');
                }
                if ($candEnd > $now) {
                    $startDt = $candStart;
                    $endDt   = $candEnd;
                    break;
                }
            }
        }

        $secondsUntilStart = $startDt->getTimestamp() - $now->getTimestamp();
        $secondsUntilEnd   = $endDt->getTimestamp() - $now->getTimestamp();
        $isLiveNow         = ($now >= $startDt && $now <= $endDt);
        // Reminder is ONLY active within 24 hours (86,400 seconds) prior to start, up until class end
        $isReminderActive  = ($now <= $endDt) && ($secondsUntilStart <= 86400);

        $schedule['next_class_date']     = $startDt->format('Y-m-d');
        $schedule['next_class_start']    = $startDt->format('Y-m-d H:i:s');
        $schedule['next_class_end']      = $endDt->format('Y-m-d H:i:s');
        $schedule['seconds_until_start'] = $secondsUntilStart;
        $schedule['seconds_until_end']   = $secondsUntilEnd;
        $schedule['hours_until_start']   = round(max(0, $secondsUntilStart) / 3600, 2);
        $schedule['is_live_now']         = $isLiveNow;
        $schedule['is_reminder_active']  = $isReminderActive;

        return $schedule;
    }
}

if (!function_exists('enrichSchedulesWithDateTime')) {
    function enrichSchedulesWithDateTime(array $schedules, ?DateTimeInterface $referenceNow = null): array {
        return array_map(function ($s) use ($referenceNow) {
            return is_array($s) ? computeScheduleDateTimeWindow($s, $referenceNow) : $s;
        }, $schedules);
    }
}
