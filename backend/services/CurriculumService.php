<?php
/**
 * Nigerian AI School System — Tutor Library & NERDC Curriculum Service
 * Implements Blueprint Sections 4, 5, 6 & 17 (Diverse Nigerian AI Tutors + NERDC RAG Knowledge Base).
 */

class CurriculumService {
    public static function getTutors(): array {
        return [
            [
                'id'                => 'tutor-adaeze',
                'name'              => 'Dr. Adaeze Okafor (AI)',
                'role_badge'        => 'AI Digital Educator · Mathematics & STEM',
                'heritage'          => 'Southeastern Nigeria · Clear Nigerian English',
                'gender'            => 'female',
                'avatar_url'        => 'assets/ai-tutors/tutor-adaeze.jpg',
                'voice_lang'        => 'en-NG',
                'voice_pitch'       => 1.04,
                'voice_rate'        => 0.97,
                'approved_levels'   => ['Primary', 'JSS', 'SSS'],
                'approved_subjects' => ['Mathematics', 'Further Mathematics', 'Basic Science', 'Data Processing', 'Computer Studies'],
                'teaching_style'    => 'Warm, structured, Socratic step-by-step problem solver using everyday Nigerian examples (markets, transport distances, engineering).',
                'intro'             => 'Hello! I am Dr. Adaeze Okafor, your AI Mathematics & STEM Educator. I break every formula into clear whiteboard steps and check your understanding gently as we go.',
                'is_active'         => true
            ],
            [
                'id'                => 'tutor-ibrahim',
                'name'              => 'Mallam Ibrahim Danjuma (AI)',
                'role_badge'        => 'AI Digital Educator · Natural & Physical Sciences',
                'heritage'          => 'Northern Nigeria · Clear Nigerian English',
                'gender'            => 'male',
                'avatar_url'        => 'assets/ai-tutors/tutor-ibrahim.jpg',
                'voice_lang'        => 'en-NG',
                'voice_pitch'       => 0.94,
                'voice_rate'        => 0.96,
                'approved_levels'   => ['JSS', 'SSS'],
                'approved_subjects' => ['Biology', 'Physics', 'Chemistry', 'Basic Science', 'Agricultural Science', 'Geography'],
                'teaching_style'    => 'Calm, observant laboratory mentor connecting scientific laws to real ecosystems, agriculture, and energy systems across Nigeria.',
                'intro'             => 'Welcome to our virtual science studio! I am Mallam Ibrahim Danjuma, your AI Science Educator. Ask me anything by voice or text and we will explore it together.',
                'is_active'         => true
            ],
            [
                'id'                => 'tutor-folake',
                'name'              => 'Mrs. Folake Adeyemi (AI)',
                'role_badge'        => 'AI Digital Educator · English, Literacy & Humanities',
                'heritage'          => 'Southwestern Nigeria · Clear Nigerian English',
                'gender'            => 'female',
                'avatar_url'        => 'assets/ai-tutors/tutor-folake.jpg',
                'voice_lang'        => 'en-NG',
                'voice_pitch'       => 1.06,
                'voice_rate'        => 0.96,
                'approved_levels'   => ['Primary', 'JSS', 'SSS'],
                'approved_subjects' => ['English Language', 'Literature-in-English', 'Civic Education', 'Christian Religious Studies (CRS)', 'Islamic Studies (IRS)', 'Nigerian History'],
                'teaching_style'    => 'Articulate, encouraging literacy and communication coach focused on comprehension, grammar mastery, essay structure, and civic values.',
                'intro'             => 'Good day! I am Mrs. Folake Adeyemi, your AI English & Humanities Educator. Together we will sharpen your reading, speaking, and exam writing skills.',
                'is_active'         => true
            ],
            [
                'id'                => 'tutor-osaze',
                'name'              => 'Mr. Osaze Egharevba (AI)',
                'role_badge'        => 'AI Digital Educator · Economics, Commerce & Governance',
                'heritage'          => 'South-South Nigeria · Clear Nigerian English',
                'gender'            => 'male',
                'avatar_url'        => 'assets/ai-tutors/tutor-osaze.jpg',
                'voice_lang'        => 'en-NG',
                'voice_pitch'       => 0.96,
                'voice_rate'        => 0.98,
                'approved_levels'   => ['JSS', 'SSS'],
                'approved_subjects' => ['Economics', 'Financial Accounting / Accounting', 'Commerce', 'Government', 'Marketing', 'Civic Education'],
                'teaching_style'    => 'Practical analytical educator illustrating economic curves, trade, and constitutional governance with relatable Nigerian commercial scenarios.',
                'intro'             => 'Welcome! I am Mr. Osaze Egharevba, your AI Economics & Commercial Educator. Let us connect classroom theory to real economic decision-making.',
                'is_active'         => true
            ]
        ];
    }

    public static function getCurriculumModules(): array {
        return [
            [
                'id'                  => 'pri-math-fractions',
                'education_level'     => 'Primary',
                'class_name'          => 'Primary 5',
                'subject'             => 'Mathematics',
                'term'                => 'Term 1',
                'topic'               => 'Fractions, Decimals & Everyday Sharing',
                'subtopic'            => 'Equivalent Fractions and Addition of Unlike Fractions',
                'source_reference'    => 'NERDC Primary Mathematics Curriculum · Theme: Number & Numeration',
                'curriculum_version'  => 'v2026.1',
                'licence_status'      => 'School Authorised Instructional Module',
                'learning_objectives' => [
                    'Identify numerator and denominator using real sharing examples.',
                    'Convert unlike fractions to a Lowest Common Multiple (LCM) denominator.',
                    'Add two proper fractions accurately and simplify the answer.'
                ],
                'chunks' => [
                    'A fraction represents equal parts of a whole. In 3/4, 3 is the numerator (parts taken) and 4 is the denominator (total equal parts).',
                    'To add fractions with different denominators like 1/2 + 1/3, first find the LCM of 2 and 3, which is 6: 1/2 = 3/6 and 1/3 = 2/6, giving 5/6.',
                    'Real-life Nigerian example: If Chidi eats 1/4 of a sliced yam loaf and Amina eats 1/2 (which is 2/4), together they ate 3/4 of the loaf.'
                ],
                'whiteboard_steps' => [
                    ['title' => 'Step 1: Understand Parts of a Fraction', 'equation' => 'Fraction = Numerator (Top) ÷ Denominator (Bottom)', 'note' => 'Example: Sharing 1 orange into 4 equal slices → 1 slice is 1/4.'],
                    ['title' => 'Step 2: Common Denominator (LCM)', 'equation' => '1/2 + 1/3  →  LCM(2, 3) = 6', 'note' => 'Convert both fractions to sixths: 1/2 = 3/6 and 1/3 = 2/6.'],
                    ['title' => 'Step 3: Add Numerators & Keep Denominator', 'equation' => '3/6 + 2/6 = (3 + 2) / 6 = 5/6', 'note' => '5 and 6 share no common factor > 1, so 5/6 is in simplest form.']
                ],
                'practice_questions' => [
                    [
                        'id' => 'pm1',
                        'question' => 'What is 1/4 + 1/2 expressed in its simplest fraction?',
                        'options' => ['2/6', '3/4', '2/4', '1/6'],
                        'answer' => 1,
                        'explanation' => 'Convert 1/2 to 2/4 so both have denominator 4: 1/4 + 2/4 = 3/4.'
                    ],
                    [
                        'id' => 'pm2',
                        'question' => 'In the fraction 5/8, what does the denominator 8 tell us?',
                        'options' => ['5 parts were shared', 'The whole is divided into 8 equal parts', 'We multiply 5 by 8', '3 parts were added'],
                        'answer' => 1,
                        'explanation' => 'The denominator (bottom number) shows the total number of equal parts in the whole.'
                    ]
                ]
            ],
            [
                'id'                  => 'pri-eng-comprehension',
                'education_level'     => 'Primary',
                'class_name'          => 'Primary 6',
                'subject'             => 'English Language',
                'term'                => 'Term 1',
                'topic'               => 'Parts of Speech & Clear Sentence Building',
                'subtopic'            => 'Nouns, Verbs, Adjectives and Subject-Verb Agreement',
                'source_reference'    => 'NERDC Primary English Studies Curriculum · Grammatical Accuracy',
                'curriculum_version'  => 'v2026.1',
                'licence_status'      => 'School Authorised Instructional Module',
                'learning_objectives' => [
                    'Distinguish nouns, action verbs, and descriptive adjectives in a sentence.',
                    'Match singular and plural subjects with the correct present-tense verb.',
                    'Write vivid, grammatically complete sentences.'
                ],
                'chunks' => [
                    'A singular subject takes a singular verb (e.g., "The trader sells fresh mangoes"), while a plural subject takes a plural verb ("The traders sell fresh mangoes").',
                    'Adjectives describe nouns by telling us which one, what kind, or how many—for example: "three bright lanterns".'
                ],
                'whiteboard_steps' => [
                    ['title' => 'Step 1: Sentence Building Blocks', 'equation' => '[Adjective] + [Noun] + [Verb] + [Object]', 'note' => '"The diligent pupil reads an interesting storybook."'],
                    ['title' => 'Step 2: Subject-Verb Agreement Rule', 'equation' => 'Singular Subject → Verb + s   |   Plural Subject → Base Verb', 'note' => 'Bola walks to school.  /  Bola and Tunde walk to school.']
                ],
                'practice_questions' => [
                    [
                        'id' => 'pe1',
                        'question' => 'Choose the correct verb: "The pupils ___ their classroom every morning."',
                        'options' => ['tidies', 'tidy', 'tidying', 'is tidy'],
                        'answer' => 1,
                        'explanation' => '"The pupils" is plural, so it takes the plural base verb "tidy".'
                    ]
                ]
            ],
            [
                'id'                  => 'jss-math-linear-eq',
                'education_level'     => 'JSS',
                'class_name'          => 'JSS 2',
                'subject'             => 'Mathematics',
                'term'                => 'Term 1',
                'topic'               => 'Algebraic Processes: Simple Linear Equations',
                'subtopic'            => 'Balancing Equations and Word Problems',
                'source_reference'    => 'NERDC Junior Secondary Mathematics Curriculum · Algebraic Processes',
                'curriculum_version'  => 'v2026.1',
                'licence_status'      => 'School Authorised Instructional Module',
                'learning_objectives' => [
                    'Translate everyday word statements into algebraic equations.',
                    'Solve single-variable linear equations using the balance method.',
                    'Verify solutions by substituting back into the original equation.'
                ],
                'chunks' => [
                    'An equation is like a balanced market scale: whatever operation you perform on the Left-Hand Side (LHS), you must perform on the Right-Hand Side (RHS).',
                    'To solve 3x + 5 = 20: subtract 5 from both sides to get 3x = 15, then divide both sides by 3 to find x = 5.'
                ],
                'whiteboard_steps' => [
                    ['title' => 'Step 1: Write the Given Equation', 'equation' => '3x + 5 = 20', 'note' => 'Goal: Isolate the unknown variable x on the left-hand side.'],
                    ['title' => 'Step 2: Inverse Operation (Subtract 5)', 'equation' => '3x + 5 − 5 = 20 − 5   ⇒   3x = 15', 'note' => 'Keep both sides of the balance equal.'],
                    ['title' => 'Step 3: Divide by Coefficient (3) & Check', 'equation' => 'x = 15 ÷ 3 = 5   |   Check: 3(5) + 5 = 20 ✓', 'note' => 'Always substitute x back to confirm accuracy!']
                ],
                'practice_questions' => [
                    [
                        'id' => 'jm1',
                        'question' => 'Solve for x: 4x − 7 = 13',
                        'options' => ['x = 3', 'x = 5', 'x = 1.5', 'x = 20'],
                        'answer' => 1,
                        'explanation' => 'Add 7 to both sides: 4x = 20. Divide by 4: x = 5.'
                    ],
                    [
                        'id' => 'jm2',
                        'question' => 'Tobi bought 3 exercise books at ₦y each and a pen for ₦200, spending ₦1,100 in total. Find y.',
                        'options' => ['₦250', '₦300', '₦350', '₦400'],
                        'answer' => 1,
                        'explanation' => '3y + 200 = 1100 → 3y = 900 → y = ₦300.'
                    ]
                ]
            ],
            [
                'id'                  => 'jss-bsci-energy',
                'education_level'     => 'JSS',
                'class_name'          => 'JSS 3',
                'subject'             => 'Basic Science',
                'term'                => 'Term 1',
                'topic'               => 'Work, Energy and Power Conservation',
                'subtopic'            => 'Forms of Energy, Conservation Law & Simple Calculations',
                'source_reference'    => 'NERDC Junior Secondary Basic Science & Technology Curriculum',
                'curriculum_version'  => 'v2026.1',
                'licence_status'      => 'School Authorised Instructional Module',
                'learning_objectives' => [
                    'Define energy and state its SI unit (Joule).',
                    'State the Law of Conservation of Energy with Nigerian household/solar examples.',
                    'Calculate Kinetic and Potential Energy in structured exercises.'
                ],
                'chunks' => [
                    'Energy is the ability or capacity to do work, measured in Joules (J). The Law of Conservation of Energy states that energy can neither be created nor destroyed, only transformed from one form to another.',
                    'At Kainji Hydroelectric Dam, gravitational potential energy of stored water converts to kinetic energy of flowing water, then mechanical turbine energy, and finally electrical energy.'
                ],
                'whiteboard_steps' => [
                    ['title' => 'Step 1: Conservation Transformation Chain', 'equation' => 'Potential Energy (Water) → Kinetic → Mechanical → Electrical', 'note' => 'Real-world Nigerian example: Kainji & Shiroro Hydroelectric Stations.'],
                    ['title' => 'Step 2: Gravitational Potential Energy', 'equation' => 'P.E. = m × g × h   (Joules)', 'note' => 'Example: Lifting a 5 kg bucket 2 m high (g = 10 m/s²) → P.E. = 5 × 10 × 2 = 100 J.']
                ],
                'practice_questions' => [
                    [
                        'id' => 'jb1',
                        'question' => 'Calculate the Potential Energy of a 4 kg mango hanging 5 m above the ground (take g = 10 m/s²).',
                        'options' => ['20 J', '90 J', '200 J', '400 J'],
                        'answer' => 2,
                        'explanation' => 'P.E. = mgh = 4 × 10 × 5 = 200 Joules.'
                    ]
                ]
            ],
            [
                'id'                  => 'sss-math-quadratics',
                'education_level'     => 'SSS',
                'class_name'          => 'SSS 2',
                'subject'             => 'Mathematics',
                'term'                => 'Term 1',
                'topic'               => 'Quadratic Equations & Factorisation / Formula',
                'subtopic'            => 'Solving ax² + bx + c = 0 for WAEC & JAMB Excellence',
                'source_reference'    => 'NERDC Senior Secondary Mathematics Curriculum · Algebraic Processes',
                'curriculum_version'  => 'v2026.1',
                'licence_status'      => 'School Authorised Instructional Module',
                'learning_objectives' => [
                    'Identify standard quadratic form ax² + bx + c = 0 where a ≠ 0.',
                    'Factorise quadratic trinomials by splitting the middle term.',
                    'Apply the quadratic formula and discriminant b² − 4ac to determine root nature.'
                ],
                'chunks' => [
                    'Every quadratic equation can be written in standard form ax² + bx + c = 0 (a ≠ 0). When factorising x² − 5x + 6 = 0, look for two factors of +6 that add up to −5: (−2) and (−3).',
                    'When an equation does not factorise neatly, apply the Almighty Formula: x = [−b ± √(b² − 4ac)] / 2a. The discriminant Δ = b² − 4ac tells us if roots are real and distinct (Δ > 0), equal (Δ = 0), or complex (Δ < 0).'
                ],
                'whiteboard_steps' => [
                    ['title' => 'Step 1: Standard Form & Factor Pair', 'equation' => 'x² − 5x + 6 = 0   (Find p, q: p·q = +6,  p + q = −5)', 'note' => 'Factors are −2 and −3 because (−2)(−3) = 6 and (−2) + (−3) = −5.'],
                    ['title' => 'Step 2: Factorise & Zero-Product Rule', 'equation' => '(x − 2)(x − 3) = 0   ⇒   x = 2  or  x = 3', 'note' => 'If A × B = 0, then either A = 0 or B = 0.'],
                    ['title' => 'Step 3: Quadratic Formula & Discriminant', 'equation' => 'x = (−b ± √(b² − 4ac)) / 2a   |   Δ = b² − 4ac', 'note' => 'Here Δ = (−5)² − 4(1)(6) = 25 − 24 = 1 > 0 → two distinct real roots.']
                ],
                'practice_questions' => [
                    [
                        'id' => 'sm1',
                        'question' => 'Find the roots of the quadratic equation x² − 7x + 12 = 0.',
                        'options' => ['x = −3 or −4', 'x = 3 or 4', 'x = 2 or 6', 'x = −2 or 6'],
                        'answer' => 1,
                        'explanation' => '(−3) × (−4) = +12 and (−3) + (−4) = −7, so (x − 3)(x − 4) = 0 ⇒ x = 3 or x = 4.'
                    ],
                    [
                        'id' => 'sm2',
                        'question' => 'What is the discriminant (b² − 4ac) of 2x² + 5x − 3 = 0?',
                        'options' => ['1', '13', '49', '−23'],
                        'answer' => 2,
                        'explanation' => 'a = 2, b = 5, c = −3 → b² − 4ac = 25 − 4(2)(−3) = 25 + 24 = 49.'
                    ]
                ]
            ],
            [
                'id'                  => 'sss-bio-cell-osmosis',
                'education_level'     => 'SSS',
                'class_name'          => 'SSS 1',
                'subject'             => 'Biology',
                'term'                => 'Term 1',
                'topic'               => 'The Cell & Its Environment: Diffusion and Osmosis',
                'subtopic'            => 'Osmosis in Living Plant & Animal Tissues (Yam Osmometer)',
                'source_reference'    => 'NERDC Senior Secondary Biology Curriculum · Organisation of Life',
                'curriculum_version'  => 'v2026.1',
                'licence_status'      => 'School Authorised Instructional Module',
                'learning_objectives' => [
                    'Differentiate clearly between diffusion and osmosis.',
                    'Explain hypotonic, isotonic, and hypertonic solutions using red blood cells and plant cells.',
                    'Describe the classic peeled yam cup osmometer practical for WASSCE.'
                ],
                'chunks' => [
                    'Osmosis is the movement of water molecules from a region of higher water potential (dilute solution) to a region of lower water potential (concentrated solution) across a selectively permeable membrane.',
                    'Practical experiment: When a cavity in a peeled raw yam tuber contains strong salt/sugar solution and sits in a Petri dish of pure water, water moves into the yam cavity by osmosis, raising the liquid level. Boiled yam fails because heat destroys the living semi-permeable cell membranes!'
                ],
                'whiteboard_steps' => [
                    ['title' => 'Step 1: Core Definition of Osmosis', 'equation' => 'Dilute (High H₂O)  ──[Semi-Permeable Membrane]──▶  Concentrated (Low H₂O)', 'note' => 'Requires a living/selectively permeable membrane (unlike simple diffusion).'],
                    ['title' => 'Step 2: Peeled Raw Yam Osmometer Practical', 'equation' => 'Raw Yam + Conc. Sugar Inside + Pure Water Outside → Level RISES', 'note' => 'Control: Boiled yam shows NO osmotic rise because cell membranes are denatured.'],
                    ['title' => 'Step 3: Plant vs Animal Cells', 'equation' => 'Hypotonic → Turgid (Plant) / Haemolysis (RBC)  |  Hypertonic → Plasmolysis', 'note' => 'Cellulose cell wall prevents plant cells from bursting in hypotonic water.']
                ],
                'practice_questions' => [
                    [
                        'id' => 'sb1',
                        'question' => 'Why does osmosis fail to occur when a boiled yam tuber is used in an osmometer experiment?',
                        'options' => ['Boiling removes all starch', 'Boiling destroys the selectively permeable living cell membranes', 'Sugar cannot dissolve near boiled yam', 'Water evaporates immediately'],
                        'answer' => 1,
                        'explanation' => 'Boiling kills the cells and denatures their selectively permeable plasma membranes.'
                    ],
                    [
                        'id' => 'sb2',
                        'question' => 'What happens to a plant cell placed in a strongly hypertonic salt solution?',
                        'options' => ['It bursts (haemolysis)', 'It becomes turgid', 'It undergoes plasmolysis as water leaves the vacuole', 'Nothing changes'],
                        'answer' => 2,
                        'explanation' => 'Water leaves the cell by exosmosis into the concentrated solution, causing the cytoplasm to pull away from the cell wall (plasmolysis).'
                    ]
                ]
            ],
            [
                'id'                  => 'sss-eng-summary-lexis',
                'education_level'     => 'SSS',
                'class_name'          => 'SSS 3',
                'subject'             => 'English Language',
                'term'                => 'Term 1',
                'topic'               => 'Summary Writing & Concord Mastery (WASSCE / UTME)',
                'subtopic'            => 'Rules of Concise Summary Sentences and Tricky Concord Rules',
                'source_reference'    => 'NERDC Senior Secondary English Language Curriculum',
                'curriculum_version'  => 'v2026.1',
                'licence_status'      => 'School Authorised Instructional Module',
                'learning_objectives' => [
                    'Write autonomous, concise summary sentences without mindless lifting or preamble traps.',
                    'Apply proximity concord and accompaniment concord ("along with", "as well as") accurately.',
                    'Avoid WAEC summary deduction penalties (extraneous detail,incomplete clauses).'
                ],
                'chunks' => [
                    'In WASSCE Summary Writing, every answer must be a complete, independent sentence (Subject + Finite Verb) written in your own words without copying verbatim phrases or listing examples.',
                    'Accompaniment Concord Rule: When a singular subject is joined to another noun by "along with", "together with", or "as well as", the verb agrees with the FIRST subject! Example: "The Principal, together with the teachers, IS attending the assembly."'
                ],
                'whiteboard_steps' => [
                    ['title' => 'Step 1: Golden Formula for WASSCE Summary', 'equation' => 'Clear Subject + Active Finite Verb + Core Point (Zero Verbatim Lifting)', 'note' => 'Avoid starting with "Because..." or "By..." which creates sentence fragments!'],
                    ['title' => 'Step 2: Accompaniment vs Proximity Concord', 'equation' => '"The captain, with his players, WAS..."  |  "Neither Ade nor his friends ARE..."', 'note' => '"Together with / as well as" looks at Subject 1; "Neither...nor" matches the nearer noun!']
                ],
                'practice_questions' => [
                    [
                        'id' => 'se1',
                        'question' => 'Choose the correct option: "The governor, together with his commissioners, ___ inspecting the new school."',
                        'options' => ['are', 'were', 'is', 'have been'],
                        'answer' => 2,
                        'explanation' => 'Under accompaniment concord ("together with"), the verb agrees with the singular head subject "The governor" → "is".'
                    ]
                ]
            ],
            [
                'id'                  => 'sss-phy-newton-motion',
                'education_level'     => 'SSS',
                'class_name'          => 'SSS 2',
                'subject'             => 'Physics',
                'term'                => 'Term 1',
                'topic'               => 'Newton’s Laws of Motion & Linear Momentum',
                'subtopic'            => 'Force, Acceleration, Impulse and Conservation of Momentum',
                'source_reference'    => 'NERDC Senior Secondary Physics Curriculum · Mechanics',
                'curriculum_version'  => 'v2026.1',
                'licence_status'      => 'School Authorised Instructional Module',
                'learning_objectives' => [
                    'State Newton’s Three Laws of Motion and identify inertia in daily transport.',
                    'Apply F = ma and Impulse Ft = mv − mu to numerical WAEC/UTME problems.',
                    'Solve elastic and inelastic collision problems using conservation of momentum.'
                ],
                'chunks' => [
                    'Newton’s First Law (Inertia) explains why passengers lurch forward when a moving BRT bus brakes suddenly—seatbelts provide the external unbalanced force safely.',
                    'Newton’s Second Law states that resultant force equals rate of change of momentum: F = (mv − mu)/t = ma, measured in Newtons (N).'
                ],
                'whiteboard_steps' => [
                    ['title' => 'Step 1: Rate of Change of Momentum', 'equation' => 'F = (mv − mu) / t  =  m(v − u) / t  =  m · a', 'note' => 'Where m = mass (kg), u = initial velocity (m/s), v = final velocity (m/s).'],
                    ['title' => 'Step 2: Worked Example', 'equation' => 'm = 1,200 kg, u = 0, v = 15 m/s, t = 5 s  ⇒  a = 3 m/s²  ⇒  F = 3,600 N', 'note' => 'Always convert grams to kg and km/h to m/s before substituting!']
                ],
                'practice_questions' => [
                    [
                        'id' => 'sp1',
                        'question' => 'A resultant force of 60 N acts on a body of mass 15 kg initially at rest. What is its acceleration?',
                        'options' => ['0.25 m/s²', '4 m/s²', '45 m/s²', '900 m/s²'],
                        'answer' => 1,
                        'explanation' => 'From F = ma, a = F / m = 60 / 15 = 4 m/s².'
                    ]
                ]
            ],
            [
                'id'                  => 'sss-eco-demand-supply',
                'education_level'     => 'SSS',
                'class_name'          => 'SSS 1',
                'subject'             => 'Economics',
                'term'                => 'Term 1',
                'topic'               => 'Theory of Demand, Supply & Market Equilibrium',
                'subtopic'            => 'Price Determination & Shifts vs Movements Along Curves',
                'source_reference'    => 'NERDC Senior Secondary Economics Curriculum · Price System',
                'curriculum_version'  => 'v2026.1',
                'licence_status'      => 'School Authorised Instructional Module',
                'learning_objectives' => [
                    'State the First Laws of Demand and Supply clearly (ceteris paribus).',
                    'Calculate equilibrium price Pe and equilibrium quantity Qe from linear equations.',
                    'Distinguish change in quantity demanded from a shift in demand.'
                ],
                'chunks' => [
                    'Ceteris paribus (all other things being equal), higher price reduces quantity demanded while increasing quantity supplied. Market equilibrium occurs where Qd = Qs.',
                    'Example: Given Qd = 80 − 2P and Qs = 20 + 4P, set 80 − 2P = 20 + 4P → 60 = 6P → Equilibrium Price Pe = ₦10, and Qe = 80 − 2(10) = 60 units.'
                ],
                'whiteboard_steps' => [
                    ['title' => 'Step 1: Equilibrium Condition', 'equation' => 'At Market Equilibrium:   Qd = Qs', 'note' => 'No excess demand (shortage) and no excess supply (surplus).'],
                    ['title' => 'Step 2: Solve for Pe and Qe', 'equation' => '80 − 2P = 20 + 4P  ⇒  6P = 60  ⇒  Pe = ₦10,  Qe = 60 units', 'note' => 'Substitute Pe = 10 into both Qd and Qs to verify both equal 60!']
                ],
                'practice_questions' => [
                    [
                        'id' => 'sec1',
                        'question' => 'If Qd = 100 − 3P and Qs = 10 + 2P, find the equilibrium price P.',
                        'options' => ['₦15', '₦18', '₦20', '₦22'],
                        'answer' => 1,
                        'explanation' => '100 − 3P = 10 + 2P → 90 = 5P → P = ₦18.'
                    ]
                ]
            ]
        ];
    }

    public static function findModuleById(string $topicId): ?array {
        foreach (self::getCurriculumModules() as $m) {
            if ($m['id'] === $topicId) {
                return $m;
            }
        }
        return null;
    }

    public static function findTutorById(string $tutorId): ?array {
        foreach (self::getTutors() as $t) {
            if ($t['id'] === $tutorId) {
                return $t;
            }
        }
        return null;
    }
}
