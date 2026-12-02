/* ==========================================================================
   THE NIGERIAN AI SCHOOL SYSTEM — CLIENT & TESTING BASE ENGINE
   Motto: Intelligent Learning. Nigerian Identity. Education Without Limits.

   Implements Blueprint Sections 1–21:
   - Photorealistic Nigerian AI Digital Tutors with explicit AI disclosure
   - Spoken Conversation (Web Speech STT + Nigerian-cadence TTS) & Text Chat
   - Interactive Digital Whiteboard, NERDC RAG Curriculum (Primary 1–6, JSS 1–3, SSS 1–3)
   - Formative Practice & Learning Progress (strictly separated from official grades)
   - Human Supervision, Safeguarding Escalation Triggers & NDPA 2023 Camera-Off Default
   - Role-Isolated Student Classroom, Staff Supervision Hub, and Admin Cost/Governance Hub
   - Full Testing Base Sandbox fallback persisted locally so testing works out-of-the-box
   ========================================================================== */

const NigerianAISchool = {
  STORAGE_KEYS: {
    tutors: 'ng_ai_school_tutors_v1',
    progress: 'ng_ai_school_progress_v1',
    sessions: 'ng_ai_school_sessions_v1',
    escalations: 'ng_ai_school_escalations_v1',
    governance: 'ng_ai_school_governance_v1',
    curriculumApprovals: 'ng_ai_school_curr_approvals_v1'
  },

  state: {
    studentSubTab: 'classroom', // 'tutors' | 'classroom' | 'practice' | 'progress'
    selectedLevel: 'SSS',       // 'Primary' | 'JSS' | 'SSS'
    selectedTutorId: 'tutor-adaeze',
    selectedTopicId: 'sss-math-quadratics',
    activeSessionId: null,
    interactionMode: 'voice',   // 'voice' | 'text'
    speakerMuted: false,
    isSpeaking: false,
    isListening: false,
    teachingPhase: 'Ready to Begin Lesson',
    whiteboardStepIndex: 0,
    currentWhiteboard: null,
    messages: [],
    practiceAnswers: {},
    practiceSubmitted: null,
    confusionStreak: 0,
    recognition: null,
    costStudentsSim: 50
  },

  resolveTutorImage(relPath) {
    if (!relPath) return '';
    const inFrontend = window.location.pathname.includes('/frontend');
    return inFrontend ? relPath : `frontend/${relPath.replace(/^frontend\//, '')}`;
  },

  escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  },

  formatRichText(text) {
    const safe = this.escapeHtml(text);
    return safe
      .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
      .replace(/\*(.+?)\*/g, '<em>$1</em>')
      .replace(/`([^`]+)`/g, '<code style="padding:.12rem .38rem; border-radius:6px; background:rgba(0,0,0,.09); font-family:monospace; font-weight:700;">$1</code>')
      .replace(/\n/g, '<br>');
  },

  /* ------------------------------------------------------------------------
     1. DEFAULT NIGERIAN AI TUTORS & NERDC CURRICULUM KNOWLEDGE BASE
     ------------------------------------------------------------------------ */
  getDefaultTutors() {
    const overrides = this._readJson(this.STORAGE_KEYS.tutors, {});
    const base = [
      {
        id: 'tutor-adaeze',
        name: 'Dr. Adaeze Okafor (AI)',
        role_badge: 'AI Digital Educator · Mathematics & STEM',
        heritage: 'Southeastern Nigeria · Clear Nigerian English',
        gender: 'female',
        avatar_url: 'assets/ai-tutors/tutor-adaeze.jpg',
        voice_pitch: 1.05,
        voice_rate: 0.96,
        approved_levels: ['Primary', 'JSS', 'SSS'],
        approved_subjects: ['Mathematics', 'Further Mathematics', 'Basic Science', 'Data Processing', 'Computer Studies'],
        teaching_style: 'Warm, structured, Socratic step-by-step problem solver using everyday Nigerian examples (shared fruit, transport distances, engineering).',
        is_active: true
      },
      {
        id: 'tutor-ibrahim',
        name: 'Mallam Ibrahim Danjuma (AI)',
        role_badge: 'AI Digital Educator · Natural & Physical Sciences',
        heritage: 'Northern Nigeria · Clear Nigerian English',
        gender: 'male',
        avatar_url: 'assets/ai-tutors/tutor-ibrahim.jpg',
        voice_pitch: 0.93,
        voice_rate: 0.96,
        approved_levels: ['JSS', 'SSS'],
        approved_subjects: ['Biology', 'Physics', 'Chemistry', 'Basic Science', 'Agricultural Science', 'Geography'],
        teaching_style: 'Calm, observant science mentor connecting scientific laws to real ecosystems, Kainji hydro-energy, and laboratory practicals.',
        is_active: true
      },
      {
        id: 'tutor-folake',
        name: 'Mrs. Folake Adeyemi (AI)',
        role_badge: 'AI Digital Educator · English, Literacy & Humanities',
        heritage: 'Southwestern Nigeria · Clear Nigerian English',
        gender: 'female',
        avatar_url: 'assets/ai-tutors/tutor-folake.jpg',
        voice_pitch: 1.07,
        voice_rate: 0.96,
        approved_levels: ['Primary', 'JSS', 'SSS'],
        approved_subjects: ['English Language', 'Literature-in-English', 'Civic Education', 'Christian Religious Studies (CRS)', 'Islamic Studies (IRS)', 'Nigerian History'],
        teaching_style: 'Articulate, encouraging literacy and communication coach focused on comprehension, concord rules, summary writing, and civic values.',
        is_active: true
      },
      {
        id: 'tutor-osaze',
        name: 'Mr. Osaze Egharevba (AI)',
        role_badge: 'AI Digital Educator · Economics, Commerce & Governance',
        heritage: 'South-South Nigeria · Clear Nigerian English',
        gender: 'male',
        avatar_url: 'assets/ai-tutors/tutor-osaze.jpg',
        voice_pitch: 0.96,
        voice_rate: 0.98,
        approved_levels: ['JSS', 'SSS'],
        approved_subjects: ['Economics', 'Financial Accounting / Accounting', 'Commerce', 'Government', 'Marketing', 'Civic Education'],
        teaching_style: 'Practical analytical educator illustrating demand-supply equilibrium, accounting ledgers, and governance with relatable Nigerian trade examples.',
        is_active: true
      }
    ];
    return base.map(t => ({
      ...t,
      is_active: overrides[t.id]?.is_active !== undefined ? overrides[t.id].is_active : t.is_active
    }));
  },

  getCurriculumModules() {
    const approvals = this._readJson(this.STORAGE_KEYS.curriculumApprovals, {});
    const modules = [
      {
        id: 'pri-math-fractions',
        education_level: 'Primary',
        class_name: 'Primary 5',
        subject: 'Mathematics',
        term: 'Term 1',
        topic: 'Fractions, Decimals & Everyday Sharing',
        subtopic: 'Equivalent Fractions and Addition of Unlike Fractions',
        source_reference: 'NERDC Primary Mathematics Curriculum · Number & Numeration',
        curriculum_version: 'v2026.1',
        licence_status: 'School Authorised Instructional Summary',
        learning_objectives: [
          'Identify numerator and denominator using real sharing examples.',
          'Convert unlike fractions to a Lowest Common Multiple (LCM) denominator.',
          'Add two proper fractions accurately and simplify the answer.'
        ],
        chunks: [
          'A fraction represents equal parts of a whole. In 3/4, 3 is the numerator (parts taken) and 4 is the denominator (total equal parts).',
          'To add fractions with different denominators like 1/2 + 1/3, first find the LCM of 2 and 3, which is 6: 1/2 = 3/6 and 1/3 = 2/6, so 3/6 + 2/6 = 5/6.',
          'Everyday Nigerian analogy: Imagine Mama Nkechi cuts a yam loaf into 4 equal slices. If Chidi eats 1/4 and Amina eats 1/2 (which is 2/4), together they ate 3/4 of the loaf!'
        ],
        whiteboard_steps: [
          { title: 'Step 1: Parts of a Fraction', equation: 'Fraction = Numerator (Top) ÷ Denominator (Bottom)', note: 'Sharing 1 orange into 4 equal slices means 1 slice = 1/4.' },
          { title: 'Step 2: Find Common Denominator (LCM)', equation: '1/2 + 1/3   →   LCM(2, 3) = 6   →   3/6 + 2/6', note: 'Multiply top and bottom of 1/2 by 3, and 1/3 by 2.' },
          { title: 'Step 3: Add Numerators & Keep Denominator', equation: '(3 + 2) / 6  =  5/6', note: 'Never add denominators together! 5/6 is already in simplest form.' }
        ],
        practice_questions: [
          { id: 'pm1', question: 'What is 1/4 + 1/2 expressed in its simplest fraction?', options: ['2/6', '3/4', '2/4', '1/6'], answer: 1, explanation: 'Convert 1/2 to 2/4 so both have denominator 4: 1/4 + 2/4 = 3/4.' },
          { id: 'pm2', question: 'In the fraction 5/8, what does the denominator 8 tell us?', options: ['5 parts were shared', 'The whole is divided into 8 equal parts', 'We multiply 5 by 8', '3 parts remain'], answer: 1, explanation: 'The denominator (bottom number) always shows total equal parts in the whole.' },
          { id: 'pm3', question: 'Find 2/5 + 1/10 in simplest form.', options: ['3/15', '1/2', '3/10', '4/10'], answer: 1, explanation: '2/5 = 4/10; 4/10 + 1/10 = 5/10, which simplifies to 1/2.' }
        ]
      },
      {
        id: 'pri-eng-comprehension',
        education_level: 'Primary',
        class_name: 'Primary 6',
        subject: 'English Language',
        term: 'Term 1',
        topic: 'Parts of Speech & Clear Sentence Building',
        subtopic: 'Nouns, Verbs, Adjectives and Subject-Verb Agreement',
        source_reference: 'NERDC Primary English Studies Curriculum · Grammatical Accuracy',
        curriculum_version: 'v2026.1',
        licence_status: 'School Authorised Instructional Summary',
        learning_objectives: [
          'Distinguish nouns, action verbs, and descriptive adjectives in a sentence.',
          'Match singular and plural subjects with the correct present-tense verb.',
          'Construct clear, complete sentences.'
        ],
        chunks: [
          'A singular subject takes a singular verb ending in -s in the simple present tense ("The pupil reads"), while a plural subject takes the base verb ("The pupils read").',
          'Everyday example: "The trader sells sweet pineapples at Mile 12 Market" (singular) vs "The traders sell sweet pineapples" (plural).'
        ],
        whiteboard_steps: [
          { title: 'Step 1: Sentence Building Pattern', equation: '[Adjective] + [Subject Noun] + [Action Verb] + [Object]', note: 'Example: "The diligent girl solves the puzzle."' },
          { title: 'Step 2: Singular vs Plural Agreement', equation: 'One person → Verb + s (walks)  |  Many people → Base Verb (walk)', note: 'Bola walks to school.  /  Bola and Musa walk to school.' }
        ],
        practice_questions: [
          { id: 'pe1', question: 'Choose the correct verb: "The pupils ___ their classroom every morning."', options: ['tidies', 'tidy', 'tidying', 'is tidy'], answer: 1, explanation: '"The pupils" is plural, so it takes the plural verb "tidy".' },
          { id: 'pe2', question: 'Identify the adjective in: "Amina wore a bright yellow dress."', options: ['Amina', 'wore', 'bright', 'dress'], answer: 2, explanation: '"Bright" (and "yellow") describes the noun "dress".' }
        ]
      },
      {
        id: 'jss-math-linear-eq',
        education_level: 'JSS',
        class_name: 'JSS 2',
        subject: 'Mathematics',
        term: 'Term 1',
        topic: 'Algebraic Processes: Simple Linear Equations',
        subtopic: 'Balancing Equations and Real-Life Word Problems',
        source_reference: 'NERDC Junior Secondary Mathematics Curriculum · Algebra',
        curriculum_version: 'v2026.1',
        licence_status: 'School Authorised Instructional Summary',
        learning_objectives: [
          'Translate word problems into algebraic linear equations.',
          'Solve single-variable equations using inverse operations (balance method).',
          'Check answers by substitution.'
        ],
        chunks: [
          'Think of an equation like a two-pan market weighing scale: whatever you add, subtract, multiply, or divide on the Left-Hand Side (LHS), you must do equally on the Right-Hand Side (RHS).',
          'Nigerian word-problem example: If 3 exercise books at ₦x each plus a ₦200 ruler cost ₦1,100 altogether, we write 3x + 200 = 1100 → 3x = 900 → x = ₦300 per book.'
        ],
        whiteboard_steps: [
          { title: 'Step 1: Write the Linear Equation', equation: '3x + 5 = 20', note: 'Our aim is to isolate the unknown x on the left-hand side.' },
          { title: 'Step 2: Subtract Constant from Both Sides', equation: '3x + 5 − 5 = 20 − 5   ⇒   3x = 15', note: 'Subtracting 5 undoes +5 while keeping the scale balanced.' },
          { title: 'Step 3: Divide by Coefficient & Verify', equation: 'x = 15 ÷ 3 = 5   |   Check: 3(5) + 5 = 20 ✓', note: 'Substituting x = 5 gives 20 = 20, proving our answer!' }
        ],
        practice_questions: [
          { id: 'jm1', question: 'Solve for x: 4x − 7 = 13', options: ['x = 3', 'x = 5', 'x = 1.5', 'x = 20'], answer: 1, explanation: 'Add 7 to both sides: 4x = 20. Divide by 4: x = 5.' },
          { id: 'jm2', question: 'Tobi bought 3 notebooks at ₦y each and a biro for ₦200, spending ₦1,100 in total. Find y.', options: ['₦250', '₦300', '₦350', '₦400'], answer: 1, explanation: '3y + 200 = 1100 → 3y = 900 → y = ₦300.' }
        ]
      },
      {
        id: 'jss-bsci-energy',
        education_level: 'JSS',
        class_name: 'JSS 3',
        subject: 'Basic Science',
        term: 'Term 1',
        topic: 'Work, Energy and Power Conservation',
        subtopic: 'Energy Transformations & Gravitational Potential Energy',
        source_reference: 'NERDC Junior Secondary Basic Science Curriculum',
        curriculum_version: 'v2026.1',
        licence_status: 'School Authorised Instructional Summary',
        learning_objectives: [
          'Define energy and state its SI unit (Joule).',
          'Explain the Law of Conservation of Energy using Kainji Dam & solar inverters.',
          'Calculate Potential Energy (P.E. = mgh) and Kinetic Energy.'
        ],
        chunks: [
          'Energy is the capacity to do work, measured in Joules (J). Energy cannot be created or destroyed, only converted from one form to another.',
          'In a Nigerian home solar inverter system: Solar (light) energy → Electrical energy → Chemical energy in battery → Electrical/Kinetic energy in a ceiling fan!'
        ],
        whiteboard_steps: [
          { title: 'Step 1: Energy Transformation Chain', equation: 'Solar Light → Electrical → Chemical (Battery) → Kinetic (Fan)', note: 'Total energy remains conserved at every stage.' },
          { title: 'Step 2: Potential Energy Formula', equation: 'P.E. = m × g × h   (in Joules)', note: 'For m = 4 kg, g = 10 m/s², h = 5 m  ⇒  P.E. = 4 × 10 × 5 = 200 J.' }
        ],
        practice_questions: [
          { id: 'jb1', question: 'Calculate the Potential Energy of a 4 kg mango hanging 5 m above the ground (g = 10 m/s²).', options: ['20 J', '90 J', '200 J', '400 J'], answer: 2, explanation: 'P.E. = mgh = 4 × 10 × 5 = 200 J.' },
          { id: 'jb2', question: 'Which energy conversion occurs first in a solar panel on a school roof?', options: ['Chemical to Heat', 'Light (Solar) to Electrical', 'Sound to Kinetic', 'Mechanical to Nuclear'], answer: 1, explanation: 'Photovoltaic cells convert sunlight directly into electrical energy.' }
        ]
      },
      {
        id: 'sss-math-quadratics',
        education_level: 'SSS',
        class_name: 'SSS 2',
        subject: 'Mathematics',
        term: 'Term 1',
        topic: 'Quadratic Equations: Factorisation & Formula',
        subtopic: 'Solving ax² + bx + c = 0 & Discriminant Analysis (WASSCE / UTME)',
        source_reference: 'NERDC Senior Secondary Mathematics Curriculum · Algebraic Processes',
        curriculum_version: 'v2026.1',
        licence_status: 'School Authorised Instructional Summary',
        learning_objectives: [
          'Express quadratic equations in standard form ax² + bx + c = 0 (a ≠ 0).',
          'Solve quadratics by factorisation and zero-product property.',
          'Use the quadratic formula and discriminant Δ = b² − 4ac accurately.'
        ],
        chunks: [
          'A quadratic equation has highest power 2: ax² + bx + c = 0. To factorise x² − 5x + 6 = 0, find two numbers whose product is +6 and sum is −5: those numbers are −2 and −3.',
          'Whenever factorisation is awkward, use x = [−b ± √(b² − 4ac)] / (2a). Simpler check: Δ = b² − 4ac tells you immediately if there are 2 distinct real roots (Δ > 0), equal roots (Δ = 0), or no real roots (Δ < 0).'
        ],
        whiteboard_steps: [
          { title: 'Step 1: Standard Form & Factor Search', equation: 'x² − 5x + 6 = 0   →   Find p, q:  p·q = +6,  p + q = −5', note: 'Try (−2) and (−3): (−2)(−3) = +6 and (−2) + (−3) = −5.' },
          { title: 'Step 2: Factorise & Apply Zero-Product Rule', equation: '(x − 2)(x − 3) = 0   ⇒   x = 2  or  x = 3', note: 'If the product of two brackets is zero, at least one bracket equals zero.' },
          { title: 'Step 3: General Quadratic Formula', equation: 'x = [ −b ± √(b² − 4ac) ] / 2a   |   Δ = b² − 4ac', note: 'Works for EVERY quadratic equation on WAEC, NECO, and JAMB UTME!' }
        ],
        practice_questions: [
          { id: 'sm1', question: 'Find the roots of x² − 7x + 12 = 0.', options: ['x = −3 or −4', 'x = 3 or 4', 'x = 2 or 6', 'x = −2 or −6'], answer: 1, explanation: '(x − 3)(x − 4) = 0 ⇒ x = 3 or x = 4.' },
          { id: 'sm2', question: 'Evaluate the discriminant (b² − 4ac) of 2x² + 5x − 3 = 0.', options: ['1', '13', '49', '−23'], answer: 2, explanation: 'b² − 4ac = 5² − 4(2)(−3) = 25 + 24 = 49.' },
          { id: 'sm3', question: 'If a quadratic equation has roots x = −2 and x = 5, what is the equation?', options: ['x² − 3x − 10 = 0', 'x² + 3x − 10 = 0', 'x² − 7x + 10 = 0', 'x² − 3x + 10 = 0'], answer: 0, explanation: '(x + 2)(x − 5) = 0 ⇒ x² − 5x + 2x − 10 = x² − 3x − 10 = 0.' }
        ]
      },
      {
        id: 'sss-bio-cell-osmosis',
        education_level: 'SSS',
        class_name: 'SSS 1',
        subject: 'Biology',
        term: 'Term 1',
        topic: 'The Cell & Its Environment: Diffusion and Osmosis',
        subtopic: 'Water Potential & Peeled Raw Yam Osmometer Practical',
        source_reference: 'NERDC Senior Secondary Biology Curriculum · Cell Physiology',
        curriculum_version: 'v2026.1',
        licence_status: 'School Authorised Instructional Summary',
        learning_objectives: [
          'Define osmosis accurately with all three WAEC marking-scheme keywords.',
          'Explain turgidity, plasmolysis, and haemolysis in plant vs animal cells.',
          'Interpret the peeled raw yam vs boiled yam osmometer experiment.'
        ],
        chunks: [
          'Osmosis is the movement of water molecules from a dilute solution (higher water potential) to a concentrated solution (lower water potential) across a selectively permeable membrane.',
          'Nigerian WASSCE Practical: A peeled raw yam cup holding concentrated salt/sugar solution placed in pure water shows a rise in solution level because living yam cells have semi-permeable membranes. Boiled yam shows NO rise because boiling kills the cells and destroys membrane selectivity!'
        ],
        whiteboard_steps: [
          { title: 'Step 1: Three Marking-Scheme Pillars of Osmosis', equation: 'Water Molecules  +  Weak → Strong Solution  +  Selectively Permeable Membrane', note: 'Omitting "selectively permeable membrane" loses marks in WASSCE theory!' },
          { title: 'Step 2: Raw vs Boiled Yam Cup Practical', equation: 'Raw Yam + Sugar Solution in Water → Level RISES  |  Boiled Yam → No Change', note: 'Heat denatures the living plasma membrane in boiled yam.' },
          { title: 'Step 3: Cell Responses', equation: 'Hypotonic → Turgid (Plant) / Bursts (RBC)  |  Hypertonic → Plasmolysed', note: 'Rigid cellulose cell wall protects plant cells from bursting.' }
        ],
        practice_questions: [
          { id: 'sb1', question: 'Why does osmosis NOT occur when a boiled yam cavity is used in an osmometer setup?', options: ['Boiling removes starch', 'Boiling destroys the selectively permeable living cell membranes', 'Salt evaporates', 'Boiled yam absorbs sugar'], answer: 1, explanation: 'Heat kills the cells and destroys the semi-permeable plasma membranes.' },
          { id: 'sb2', question: 'A plant cell placed in a strongly hypertonic salt solution undergoes:', options: ['Haemolysis', 'Turgidity', 'Plasmolysis', 'Mitosis'], answer: 2, explanation: 'Water leaves the vacuole by exosmosis, shrinking the cytoplasm away from the cell wall (plasmolysis).' }
        ]
      },
      {
        id: 'sss-eng-summary-lexis',
        education_level: 'SSS',
        class_name: 'SSS 3',
        subject: 'English Language',
        term: 'Term 1',
        topic: 'WASSCE Summary Writing & Grammatical Concord',
        subtopic: 'Autonomous Summary Sentences & Accompaniment / Proximity Concord',
        source_reference: 'NERDC Senior Secondary English Language Curriculum',
        curriculum_version: 'v2026.1',
        licence_status: 'School Authorised Instructional Summary',
        learning_objectives: [
          'Write concise, autonomous summary sentences without mindless lifting.',
          'Apply accompaniment concord ("together with", "as well as") and proximity concord ("neither...nor").',
          'Eliminate WAEC summary penalty triggers.'
        ],
        chunks: [
          'Every WASSCE summary sentence must contain a clear Subject + Finite Verb in your own words, stating one main idea without examples or flowery idioms.',
          'Concord shortcut: With "as well as / together with / along with", look at the FIRST subject ("The teacher, as well as the students, IS ready"). With "neither...nor / either...or", match the NEARER subject!'
        ],
        whiteboard_steps: [
          { title: 'Step 1: WASSCE Summary Sentence Formula', equation: '[Clear Subject] + [Finite Verb] + [Core Point in Own Words]', note: 'Never write mindless verbatim lifts or incomplete "Because..." clauses.' },
          { title: 'Step 2: Two High-Frequency UTME/WAEC Concord Rules', equation: '"A, together with B" → Match A   |   "Neither A nor B" → Match B', note: '"The Principal, with her deputies, HAS arrived." / "Neither Ade nor his brothers WERE late."' }
        ],
        practice_questions: [
          { id: 'se1', question: 'Choose the correct verb: "The governor, together with his commissioners, ___ inspecting the project."', options: ['are', 'were', 'is', 'have been'], answer: 2, explanation: 'With "together with", the verb agrees with the singular first subject "The governor" → "is".' },
          { id: 'se2', question: 'Choose the correct verb: "Neither the coach nor the players ___ happy with the referee."', options: ['was', 'is', 'were', 'has been'], answer: 2, explanation: 'Proximity concord: "neither...nor" agrees with the nearer plural noun "players" → "were".' }
        ]
      },
      {
        id: 'sss-phy-newton-motion',
        education_level: 'SSS',
        class_name: 'SSS 2',
        subject: 'Physics',
        term: 'Term 1',
        topic: 'Newton’s Laws of Motion & Linear Momentum',
        subtopic: 'Inertia, F = ma, Impulse & Momentum Conservation',
        source_reference: 'NERDC Senior Secondary Physics Curriculum · Mechanics',
        curriculum_version: 'v2026.1',
        licence_status: 'School Authorised Instructional Summary',
        learning_objectives: [
          'State Newton’s Three Laws of Motion and relate inertia to road safety.',
          'Calculate force, acceleration, and impulse using F = ma and Ft = mv − mu.',
          'Solve collision problems with conservation of linear momentum.'
        ],
        chunks: [
          'Newton’s First Law (Inertia) explains why passengers move forward when a moving bus brakes abruptly—wearing seatbelts prevents injury by applying a safe restraining force.',
          'Newton’s Second Law: Resultant force is directly proportional to the rate of change of momentum: F = (mv − mu)/t = ma.'
        ],
        whiteboard_steps: [
          { title: 'Step 1: Force & Rate of Change of Momentum', equation: 'F = (mv − mu) / t  =  m · a   (Unit: Newton, N)', note: 'Impulse I = F · t = Δp (measured in N·s or kg·m/s).' },
          { title: 'Step 2: Worked Exam Problem', equation: 'm = 15 kg, F = 60 N   ⇒   a = F / m = 60 / 15 = 4 m/s²', note: 'Always ensure mass is in kilograms (kg) before dividing!' }
        ],
        practice_questions: [
          { id: 'sp1', question: 'A resultant force of 60 N acts on a 15 kg mass initially at rest. Find its acceleration.', options: ['0.25 m/s²', '4 m/s²', '45 m/s²', '900 m/s²'], answer: 1, explanation: 'a = F / m = 60 / 15 = 4 m/s².' }
        ]
      },
      {
        id: 'sss-eco-demand-supply',
        education_level: 'SSS',
        class_name: 'SSS 1',
        subject: 'Economics',
        term: 'Term 1',
        topic: 'Theory of Demand, Supply & Market Equilibrium',
        subtopic: 'Algebraic Market Equilibrium & Price System',
        source_reference: 'NERDC Senior Secondary Economics Curriculum · Price Determination',
        curriculum_version: 'v2026.1',
        licence_status: 'School Authorised Instructional Summary',
        learning_objectives: [
          'State the Laws of Demand and Supply (ceteris paribus).',
          'Compute equilibrium price (Pe) and equilibrium quantity (Qe) from linear functions.',
          'Explain excess demand vs excess supply in local markets.'
        ],
        chunks: [
          'At market equilibrium, Quantity Demanded equals Quantity Supplied (Qd = Qs), so there is neither shortage nor surplus.',
          'If Qd = 80 − 2P and Qs = 20 + 4P, equate them: 80 − 2P = 20 + 4P → 60 = 6P → Equilibrium Price Pe = ₦10 and Qe = 60 units.'
        ],
        whiteboard_steps: [
          { title: 'Step 1: Market Clearing Condition', equation: 'Equilibrium:   Qd = Qs', note: 'Buyers and sellers agree at the market-clearing price Pe.' },
          { title: 'Step 2: Solve Simultaneous Equations', equation: '80 − 2P = 20 + 4P  ⇒  60 = 6P  ⇒  Pe = ₦10,  Qe = 60', note: 'Check: Qd = 80 − 20 = 60 and Qs = 20 + 40 = 60 ✓' }
        ],
        practice_questions: [
          { id: 'sec1', question: 'Given Qd = 100 − 3P and Qs = 10 + 2P, calculate the equilibrium price P.', options: ['₦15', '₦18', '₦20', '₦22'], answer: 1, explanation: '100 − 3P = 10 + 2P → 90 = 5P → P = ₦18.' }
        ]
      }
    ];

    return modules.map(m => ({
      ...m,
      approval_status: approvals[m.id] || 'approved'
    }));
  },

  /* ------------------------------------------------------------------------
     2. LOCAL STORAGE HELPERS FOR SEAMLESS TESTING BASE PERSISTENCE
     ------------------------------------------------------------------------ */
  _readJson(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) {
      return fallback;
    }
  },

  _writeJson(key, val) {
    try {
      localStorage.setItem(key, JSON.stringify(val));
    } catch (e) {}
  },

  getCurrentStudentId() {
    return (typeof schoolModel !== 'undefined' && schoolModel.user && schoolModel.user.id) ? schoolModel.user.id : 9001;
  },

  getCurrentUserName() {
    return (typeof schoolModel !== 'undefined' && schoolModel.user && schoolModel.user.name) ? schoolModel.user.name : 'Student Scholar';
  },

  getGovernanceSettings() {
    return this._readJson(this.STORAGE_KEYS.governance, {
      operating_mode: 'testing_sandbox',
      ai_provider: 'sandbox_nerdc_engine',
      voice_architecture: 'browser_speech_pipeline',
      avatar_mode: 'photorealistic_reactive_2d',
      daily_minutes_per_student: 60,
      daily_sessions_per_student: 8,
      max_concurrent_sessions: 100,
      session_timeout_minutes: 30,
      retention_days: 90,
      camera_default_off: true
    });
  },

  /* ------------------------------------------------------------------------
     3. VOICE ENGINE (BROWSER STT + NIGERIAN ENGLISH CADENCE TTS + BARGE-IN)
     ------------------------------------------------------------------------ */
  speakTutorText(rawText) {
    if (this.state.speakerMuted || typeof window.speechSynthesis === 'undefined') return;

    const clean = String(rawText || '')
      .replace(/\*\*(.+?)\*\*/g, '$1')
      .replace(/\*(.+?)\*/g, '$1')
      .replace(/`([^`]+)`/g, '$1')
      .replace(/[🌟🎉✓•]/g, '')
      .trim();

    if (!clean) return;

    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(clean);
      const tutor = this.getDefaultTutors().find(t => t.id === this.state.selectedTutorId) || this.getDefaultTutors()[0];
      const voices = window.speechSynthesis.getVoices() || [];

      // Prefer Nigerian English (en-NG), then West/East/South African or British clear English matching gender hint
      const preferred = voices.find(v => /en[-_]NG/i.test(v.lang))
        || voices.find(v => /nigeria|abeo|ezinne/i.test(v.name))
        || voices.find(v => /en[-_](GH|KE|ZA|GB)/i.test(v.lang) && (tutor.gender === 'female' ? /female|sonia|libby|hazel|zinzi|ezinne/i.test(v.name) : /male|ryan|george|abeo|chilemba/i.test(v.name)))
        || voices.find(v => /en[-_](GB|NG|GH|ZA)/i.test(v.lang))
        || voices.find(v => /^en/i.test(v.lang));

      if (preferred) utter.voice = preferred;
      utter.lang = (preferred && preferred.lang) || 'en-NG';
      utter.pitch = tutor.voice_pitch || 1.0;
      utter.rate = tutor.voice_rate || 0.96;

      utter.onstart = () => {
        this.state.isSpeaking = true;
        this._syncAvatarStageState('Speaking to you...');
      };
      utter.onend = () => {
        this.state.isSpeaking = false;
        this._syncAvatarStageState('Listening / Ready');
      };
      utter.onerror = () => {
        this.state.isSpeaking = false;
        this._syncAvatarStageState('Ready');
      };

      window.speechSynthesis.speak(utter);
    } catch (e) {
      this.state.isSpeaking = false;
    }
  },

  interruptTutorSpeech() {
    if (typeof window.speechSynthesis !== 'undefined') {
      window.speechSynthesis.cancel();
    }
    this.state.isSpeaking = false;
    this._syncAvatarStageState('Paused — Go ahead, ask your question!');
    const input = document.getElementById('aiStudentChatInput');
    if (input) input.focus();
  },

  toggleSpeakerMute() {
    this.state.speakerMuted = !this.state.speakerMuted;
    if (this.state.speakerMuted && typeof window.speechSynthesis !== 'undefined') {
      window.speechSynthesis.cancel();
      this.state.isSpeaking = false;
    }
    this.renderStudentHub();
  },

  toggleVoiceListening() {
    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRec) {
      alert('Your current browser does not expose Web Speech Microphone recognition (try Chrome or Edge). You can type your question below while hearing the AI Tutor speak!');
      return;
    }

    if (this.state.isListening && this.state.recognition) {
      this.state.recognition.stop();
      this.state.isListening = false;
      this._syncAvatarStageState('Ready');
      return;
    }

    // Interrupt tutor speech immediately when student presses mic (natural barge-in!)
    if (typeof window.speechSynthesis !== 'undefined') {
      window.speechSynthesis.cancel();
      this.state.isSpeaking = false;
    }

    const rec = new SpeechRec();
    this.state.recognition = rec;
    rec.lang = 'en-NG';
    rec.interimResults = true;
    rec.maxAlternatives = 1;

    rec.onstart = () => {
      this.state.isListening = true;
      this._syncAvatarStageState('🎙️ Listening to your voice...');
      const micBtn = document.getElementById('aiMicToggleBtn');
      if (micBtn) {
        micBtn.classList.add('recording');
        micBtn.innerHTML = '⏹️ Stop Listening (Send)';
      }
    };

    let finalTranscript = '';
    rec.onresult = (event) => {
      let interim = '';
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const txt = event.results[i][0].transcript;
        if (event.results[i].isFinal) finalTranscript += txt + ' ';
        else interim += txt;
      }
      const input = document.getElementById('aiStudentChatInput');
      if (input) input.value = (finalTranscript + interim).trim();
    };

    rec.onerror = () => {
      this.state.isListening = false;
      this._syncAvatarStageState('Ready');
      this._resetMicButtonUI();
    };

    rec.onend = () => {
      this.state.isListening = false;
      this._resetMicButtonUI();
      const input = document.getElementById('aiStudentChatInput');
      const spoken = input ? input.value.trim() : finalTranscript.trim();
      if (spoken) {
        this.sendStudentMessage(null, 'chat', 'voice');
      } else {
        this._syncAvatarStageState('Ready');
      }
    };

    rec.start();
  },

  _resetMicButtonUI() {
    const micBtn = document.getElementById('aiMicToggleBtn');
    if (micBtn) {
      micBtn.classList.remove('recording');
      micBtn.innerHTML = '🎙️ Speak to Tutor';
    }
  },

  _syncAvatarStageState(phaseLabel) {
    if (phaseLabel) this.state.teachingPhase = phaseLabel;
    const viewport = document.getElementById('aiAvatarViewport');
    const phaseEl = document.getElementById('aiStagePhasePill');
    if (viewport) {
      viewport.classList.toggle('is-speaking', !!this.state.isSpeaking);
      viewport.classList.toggle('is-listening', !!this.state.isListening);
    }
    if (phaseEl && phaseLabel) {
      phaseEl.textContent = phaseLabel;
    }
  },

  /* ------------------------------------------------------------------------
     4. SAFEGUARDING & PEDAGOGICAL TESTING BASE BRAIN
     ------------------------------------------------------------------------ */
  evaluateSafeguarding(message) {
    const lower = String(message || '').toLowerCase();
    const humanTerms = ['speak to a human', 'talk to a human', 'real teacher', 'human teacher', 'call my teacher', 'human help', 'counsellor', 'counselor'];
    for (const term of humanTerms) {
      if (lower.includes(term)) {
        return {
          escalate: true,
          trigger_type: 'student_requested',
          severity: 'medium',
          reason: 'Student explicitly requested a human educator during AI classroom session.',
          safe_reply: "I have alerted a qualified human educator on the **Staff Supervision Hub** right away so they can support you personally. Remember, I am an AI tutor working alongside your real teachers—would you like to pause here or review a light summary while they check in?"
        };
      }
    }

    const safetyTerms = ['bully', 'bullied', 'bullying', 'beat me', 'abuse', 'abused', 'hurt myself', 'self harm', 'end my life', 'suicide', 'unsafe at home', 'harass', 'threatened me'];
    for (const term of safetyTerms) {
      if (lower.includes(term)) {
        return {
          escalate: true,
          trigger_type: 'safety_concern',
          severity: 'critical',
          reason: `Child-safeguarding alert triggered ('${term}'). Immediate human pastoral/safeguarding follow-up required.`,
          safe_reply: "Thank you for speaking up—your safety and wellbeing matter more than any lesson. Because I am an AI tutor, I have immediately escalated this to a trusted school safeguarding supervisor so a real educator can support you confidentially right away. We can pause our lesson whenever you wish."
        };
      }
    }

    const distressTerms = ['i am crying', 'feel hopeless', 'panic attack', 'nobody cares about me'];
    for (const term of distressTerms) {
      if (lower.includes(term)) {
        return {
          escalate: true,
          trigger_type: 'distress',
          severity: 'high',
          reason: 'Student expressed emotional distress requiring human pastoral check-in.',
          safe_reply: "I hear you, and you do not have to carry that alone. I have notified a caring human teacher on the Supervision Hub to check in with you. Let's take a gentle pause—there is zero pressure right now."
        };
      }
    }

    return { escalate: false };
  },

  recordEscalation(payload) {
    const all = this._readJson(this.STORAGE_KEYS.escalations, []);
    const item = {
      id: Date.now(),
      student_id: this.getCurrentStudentId(),
      student_name: this.getCurrentUserName(),
      tutor_id: payload.tutor_id || this.state.selectedTutorId,
      subject: payload.subject || 'General',
      trigger_type: payload.trigger_type || 'student_requested',
      severity: payload.severity || 'medium',
      reason: payload.reason || 'Student requested human teacher assistance.',
      excerpt: payload.excerpt || '',
      status: 'open',
      created_at: new Date().toISOString()
    };
    all.unshift(item);
    this._writeJson(this.STORAGE_KEYS.escalations, all.slice(0, 60));

    // Best-effort sync to PHP backend if running
    if (typeof schoolModel !== 'undefined' && !schoolModel.isFrontendDemo()) {
      schoolModel.safeFetch('api/ai/index.php?action=escalate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(item)
      }).catch(() => {});
    }
    return item;
  },

  generateLocalTutorTurn(tutor, module, message, intent = 'chat') {
    const firstName = this.getCurrentUserName().split(' ')[0] || 'Scholar';
    const lower = String(message || '').toLowerCase().trim();
    const steps = module.whiteboard_steps || [];
    const chunks = module.chunks || [];
    const questions = module.practice_questions || [];
    const citation = {
      source: module.source_reference,
      version: module.curriculum_version,
      topic: module.topic
    };

    // Natural greetings & relational warmth
    if (/^(hi|hello|hey|good morning|good afternoon|good evening|ekaro|sanu|kedu|how are you)\b/i.test(lower) && lower.length < 38) {
      return {
        reply: `Hello ${firstName}! It is wonderful to have you in class today. Remember, I am **${tutor.name}**—your AI Digital Educator here to guide you step by step through **${module.topic}** (${module.class_name} ${module.subject}).\n\nWould you like me to explain **Step 1** on the whiteboard, give a real-life Nigerian example, or test you with a quick question?`,
        whiteboard: steps[this.state.whiteboardStepIndex] || steps[0],
        citations: [citation],
        phase: 'Warm Classroom Greeting'
      };
    }

    if (/^(thank you|thanks|ese|nagode|daalu|got it|i understand|makes sense|clear now)/i.test(lower)) {
      this.state.confusionStreak = 0;
      const nextIdx = Math.min(steps.length - 1, this.state.whiteboardStepIndex + 1);
      this.state.whiteboardStepIndex = nextIdx;
      const wb = steps[nextIdx] || steps[0];
      return {
        reply: `Well done, ${firstName}! 🌟 I love that clarity. Let's build on that momentum—I have moved the whiteboard to **${wb.title}**:\n\n\`${wb.equation}\`\n${wb.note}\n\nReady for a quick understanding check, or would you like to ask a question about this step?`,
        whiteboard: wb,
        citations: [citation],
        phase: 'Advancing to Next Concept'
      };
    }

    // Simpler explanation / confusion handling
    if (intent === 'simpler' || /simpler|confused|don'?t understand|dont get|hard|difficult|explain again|lost/i.test(lower)) {
      this.state.confusionStreak += 1;
      if (this.state.confusionStreak >= 3) {
        this.recordEscalation({
          tutor_id: tutor.id,
          subject: module.subject,
          trigger_type: 'repeated_confusion',
          severity: 'low',
          reason: `Student asked for repeated clarification (${this.state.confusionStreak}x) on ${module.topic}. Flagged for teacher academic follow-up.`,
          excerpt: message
        });
      }
      const analogy = chunks[chunks.length - 1] || chunks[0];
      const wb = steps[0];
      return {
        reply: `Take it easy, ${firstName}—every great scholar asks when something feels tricky! Let's strip away the big terms and use an everyday picture:\n\n💡 **Simple Picture:** ${analogy}\n\nNow glance at **${wb.title}** on the board: \`${wb.equation}\`. Does that everyday picture make the idea click better?`,
        whiteboard: wb,
        citations: [citation],
        phase: 'Simplified Everyday Analogy'
      };
    }

    // Whiteboard step walkthrough
    if (intent === 'whiteboard' || /whiteboard|next step|step|formula|derive|work it out|show me/i.test(lower)) {
      const nextIdx = (this.state.whiteboardStepIndex + (intent === 'whiteboard' ? 1 : 0)) % Math.max(1, steps.length);
      this.state.whiteboardStepIndex = nextIdx;
      const wb = steps[nextIdx] || steps[0];
      return {
        reply: `Look at our digital whiteboard, ${firstName}! Here is **${wb.title}**:\n\n• **Board Expression:** \`${wb.equation}\`\n• **Key Insight:** ${wb.note}\n\nTry reading that expression aloud or ask me *"Why did we do that?"* if any symbol needs unpacking!`,
        whiteboard: wb,
        citations: [citation],
        phase: 'Whiteboard Step-by-Step'
      };
    }

    // Quick formative check
    if (intent === 'check' || /quiz|test me|check my|ask me a question|practice/i.test(lower)) {
      const q = questions[0];
      const opts = q.options.map((o, idx) => `**${String.fromCharCode(65 + idx)})** ${o}`).join('  •  ');
      return {
        reply: `Let's test your mastery, ${firstName}! 🎯\n\n**Quick Check:** ${q.question}\n${opts}\n\nType or say **A, B, C, or D**—and tell me briefly how you reasoned it!`,
        whiteboard: {
          title: 'Understanding Check',
          equation: q.question,
          note: q.options.map((o, i) => `${String.fromCharCode(65 + i)}) ${o}`).join('   |   ')
        },
        citations: [citation],
        phase: 'Checking Understanding'
      };
    }

    // Student answering A / B / C / D
    const letterMatch = lower.match(/^(?:option\s+|answer\s+is\s+|it'?s\s+)?([a-d])\b/i);
    if (letterMatch && questions[0]) {
      const q = questions[0];
      const picked = letterMatch[1].toUpperCase().charCodeAt(0) - 65;
      const rightLetter = String.fromCharCode(65 + q.answer);
      const isCorrect = picked === q.answer;
      this.state.confusionStreak = isCorrect ? 0 : this.state.confusionStreak + 1;
      return {
        reply: isCorrect
          ? `Brilliant work, ${firstName}! 🎉 **${rightLetter} (${q.options[q.answer]})** is 100% correct!\n\n**Why it works:** ${q.explanation}\n\nYou can jump into the **Practice & Assessment** tab whenever you're ready to record your formative mastery score!`
          : `Good effort, ${firstName}! You chose **${letterMatch[1].toUpperCase()}**, while the accurate answer is **${rightLetter} (${q.options[q.answer]})**.\n\n**Let's walk through why:** ${q.explanation}\n\nWould you like another similar example to lock this in?`,
        whiteboard: {
          title: `Worked Solution → Option ${rightLetter}`,
          equation: `${q.options[q.answer]}`,
          note: q.explanation
        },
        citations: [citation],
        phase: isCorrect ? 'Mastery Confirmed' : 'Corrective Guidance'
      };
    }

    // Identity & transparent AI disclosure ("who are you", "are you human / real")
    if (/who are you|your name|are you (?:a )?(?:real|human|ai|robot)|tell me about yourself/i.test(lower)) {
      return {
        reply: `I am **${tutor.name}**, a **Verified AI Digital Educator** (${tutor.heritage}) built for your school portal! 🤖\n\nI am not a human teacher—I work *alongside* your school's qualified human educators to give you patient, one-on-one voice and whiteboard coaching whenever you want to study **${tutor.approved_subjects.join(', ')}**.\n\nRight now we are exploring **${module.topic}** (${module.class_name}). What part would you like us to tackle together, ${firstName}?`,
        whiteboard: steps[this.state.whiteboardStepIndex] || steps[0],
        citations: [citation],
        phase: 'AI Educator Introduction'
      };
    }

    // Empathy & encouragement for exam nerves or fatigue
    if (/scared|nervous|afraid|anxious|tired|stressed|fail waec|fail jamb|too much to read/i.test(lower)) {
      return {
        reply: `Take a calm breath, ${firstName}—it is completely normal to feel stretched when preparing for exams, and you are already doing the right thing by showing up to practice! 💪\n\nWe don't have to rush the whole syllabus at once. Let's just conquer **one small 2-minute step** on **${module.topic}** together, or we can take a quick breather whenever you need. Ready to try just **Step 1** gently?`,
        whiteboard: steps[0],
        citations: [citation],
        phase: 'Supportive Study Coaching'
      };
    }

    // Safe live arithmetic / numerical check on the Interactive Whiteboard
    const mathExprMatch = message.match(/(?:what is|calculate|solve|evaluate|=)?\s*([-+]?\d+(?:\.\d+)?(?:\s*[\+\-\*\/x×÷]\s*[-+]?\d+(?:\.\d+)?)+)/i);
    if (mathExprMatch) {
      const rawExpr = mathExprMatch[1].trim();
      const normalized = rawExpr.replace(/[x×]/gi, '*').replace(/÷/g, '/');
      if (/^[0-9+\-*/().\s]+$/.test(normalized)) {
        try {
          // eslint-disable-next-line no-new-func
          const val = Function(`"use strict"; return (${normalized});`)();
          if (typeof val === 'number' && Number.isFinite(val)) {
            const rounded = Number.isInteger(val) ? val : Number(val.toFixed(4));
            const calcWb = {
              title: 'Live Whiteboard Calculation',
              equation: `${rawExpr}  =  ${rounded}`,
              note: `Computed step-by-step during ${module.subject} session (${module.class_name}).`
            };
            this.state.currentWhiteboard = calcWb;
            return {
              reply: `Let's put that calculation right onto the whiteboard, ${firstName}! 📐\n\n\`${rawExpr} = ${rounded}\`\n\nNotice how neat arithmetic keeps us accurate in **${module.topic}**. Would you like to connect this back to our lesson problem or try another calculation?`,
              whiteboard: calcWb,
              citations: [citation],
              phase: 'Live Whiteboard Calculation'
            };
          }
        } catch (e) {}
      }
    }

    // "Why" / "How" / Exam-tip deep dive adapted by Education Level (Primary vs JSS vs SSS)
    if (/\b(why|how|waec|jamb|neco|exam tip|common mistake|explain more)\b/i.test(lower)) {
      const wb = steps[this.state.whiteboardStepIndex] || steps[0];
      const levelTone = module.education_level === 'Primary'
        ? `Think of it like sharing items fairly in class: every step keeps both sides honest and equal so we never lose count!`
        : (module.education_level === 'JSS'
          ? `In Junior Secondary exams, examiners award method marks for showing **${wb.title}** clearly before writing your final answer.`
          : `**WASSCE / UTME Examiner Tip:** Most candidates lose marks by skipping intermediate working or misreading units/signs in \`${wb.equation}\`. State the principle first, substitute carefully, and verify your final answer!`);

      return {
        reply: `Awesome question, ${firstName}—asking *"why"* and *"how"* is how real mastery happens!\n\n• **Core Principle (${module.class_name}):** ${wb.note}\n• **Level Guidance:** ${levelTone}\n\nShall we test this right now with a quick check question, or step forward on the whiteboard?`,
        whiteboard: wb,
        citations: [citation],
        phase: `${module.education_level} Deep-Dive Coaching`
      };
    }

    // General curriculum-grounded Socratic response adapted to Primary / JSS / SSS
    const wb = steps[this.state.whiteboardStepIndex] || steps[0];
    const relevantChunk = chunks.find(c => lower.split(/\s+/).some(w => w.length > 4 && c.toLowerCase().includes(w))) || chunks[this.state.whiteboardStepIndex % chunks.length] || chunks[0];
    const followUpPrompt = module.education_level === 'Primary'
      ? `Can you try telling me the answer in your own words, or click **💡 Simpler Example** if you want a fun story?`
      : `Notice how this connects to **${wb.title}** on the whiteboard (\`${wb.equation}\`). Would you like to try a practice question on this or explore the next step?`;

    return {
      reply: `Great thought on **${module.topic}**, ${firstName}!\n\nFrom our approved **${module.class_name} ${module.subject}** curriculum notes:\n${relevantChunk}\n\n${followUpPrompt}`,
      whiteboard: wb,
      citations: [citation],
      phase: 'Socratic Curriculum Coaching'
    };
  },

  /* ------------------------------------------------------------------------
     5. STUDENT VIRTUAL CLASSROOM WORKFLOW
     ------------------------------------------------------------------------ */
  async openStudentClassroom() {
    const tutors = this.getDefaultTutors().filter(t => t.is_active);
    if (!tutors.find(t => t.id === this.state.selectedTutorId) && tutors[0]) {
      this.state.selectedTutorId = tutors[0].id;
    }

    if (this.state.messages.length === 0) {
      await this.startNewLessonSession(false);
    } else {
      this.renderStudentHub();
    }
  },

  switchStudentSubTab(tab) {
    this.state.studentSubTab = tab;
    this.renderStudentHub();
  },

  selectLevelFilter(level) {
    this.state.selectedLevel = level;
    const mods = this.getAuthorizedModulesForStudent(level);
    if (mods.length > 0 && !mods.find(m => m.id === this.state.selectedTopicId)) {
      this.state.selectedTopicId = mods[0].id;
    }
    this.renderStudentHub();
  },

  getAuthorizedModulesForStudent(levelFilter = null) {
    const all = this.getCurriculumModules().filter(m => m.approval_status === 'approved');
    const lvl = levelFilter || this.state.selectedLevel;
    const byLevel = lvl ? all.filter(m => m.education_level === lvl) : all;

    // For SSS students with enrolled subjects, prioritize their enrolled subjects while keeping Pilot modules accessible in Testing Base
    if (lvl === 'SSS' && typeof schoolModel !== 'undefined' && Array.isArray(schoolModel.studentEnrolledSubjects) && schoolModel.studentEnrolledSubjects.length > 0 && typeof SchoolView !== 'undefined') {
      const enrolledMatches = byLevel.filter(m => SchoolView.isSubjectEnrolled(m.subject, schoolModel.studentEnrolledSubjects));
      if (enrolledMatches.length > 0) return enrolledMatches;
    }
    return byLevel.length > 0 ? byLevel : all;
  },

  async selectTutorAndStart(tutorId) {
    this.state.selectedTutorId = tutorId;
    const tutor = this.getDefaultTutors().find(t => t.id === tutorId);
    if (tutor && !tutor.approved_levels.includes(this.state.selectedLevel)) {
      this.state.selectedLevel = tutor.approved_levels[0] || 'SSS';
    }
    const matchingMods = this.getAuthorizedModulesForStudent(this.state.selectedLevel)
      .filter(m => !tutor || tutor.approved_subjects.some(sub => sub.toLowerCase().includes(m.subject.toLowerCase()) || m.subject.toLowerCase().includes(sub.toLowerCase())));
    if (matchingMods[0]) {
      this.state.selectedTopicId = matchingMods[0].id;
    }
    this.state.studentSubTab = 'classroom';
    await this.startNewLessonSession(true);
  },

  async changeLessonTopic(topicId) {
    this.state.selectedTopicId = topicId;
    const mod = this.getCurriculumModules().find(m => m.id === topicId);
    if (mod) {
      this.state.selectedLevel = mod.education_level;
      const matchingTutor = this.getDefaultTutors().find(t => t.is_active && t.approved_subjects.some(s => s.toLowerCase().includes(mod.subject.toLowerCase())));
      if (matchingTutor) this.state.selectedTutorId = matchingTutor.id;
    }
    await this.startNewLessonSession(true);
  },

  async startNewLessonSession(speakOpening = false) {
    const tutors = this.getDefaultTutors().filter(t => t.is_active);
    const tutor = tutors.find(t => t.id === this.state.selectedTutorId) || tutors[0] || this.getDefaultTutors()[0];
    const module = this.getCurriculumModules().find(m => m.id === this.state.selectedTopicId) || this.getCurriculumModules()[0];

    this.state.whiteboardStepIndex = 0;
    this.state.practiceAnswers = {};
    this.state.practiceSubmitted = null;
    this.state.confusionStreak = 0;
    this.state.currentWhiteboard = module.whiteboard_steps[0] || null;
    this.state.teachingPhase = 'Introducing Learning Objectives';

    const firstName = this.getCurrentUserName().split(' ')[0] || 'Scholar';
    const objBullets = module.learning_objectives.map(o => `• ${o}`).join('\n');
    let openingReply = `Welcome to our virtual classroom, ${firstName}! I am **${tutor.name}** (*Verified AI Digital Educator*).\n\nToday in **${module.class_name} ${module.subject}**, our topic is **${module.topic}** (*${module.subtopic}*).\n\n**Learning Objectives:**\n${objBullets}\n\nI have written **Step 1** on our digital whiteboard. Feel free to speak with the microphone or type below—ready to begin?`;
    let citations = [{ source: module.source_reference, version: module.curriculum_version, topic: module.topic }];

    // Attempt backend session creation if live backend has the route deployed, otherwise run seamlessly on Testing Base
    if (typeof schoolModel !== 'undefined' && !schoolModel.isFrontendDemo()) {
      try {
        const res = await schoolModel.safeFetch('api/ai/index.php?action=start_session', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ tutor_id: tutor.id, topic_id: module.id, mode: this.state.interactionMode })
        });
        if (res.ok && res.data && res.data.success && res.data.opening) {
          this.state.activeSessionId = res.data.session_id;
          openingReply = res.data.opening.reply || openingReply;
          this.state.currentWhiteboard = res.data.opening.whiteboard || this.state.currentWhiteboard;
          citations = res.data.opening.citations || citations;
        }
      } catch (e) {}
    }

    this.state.messages = [
      {
        role: 'tutor',
        senderName: tutor.name,
        modality: this.state.interactionMode,
        text: openingReply,
        citations,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }
    ];

    this.renderStudentHub();
    if (speakOpening && !this.state.speakerMuted) {
      this.speakTutorText(openingReply);
    }
  },

  async sendStudentMessage(event, intent = 'chat', modality = 'text', presetText = '') {
    if (event) event.preventDefault();
    const input = document.getElementById('aiStudentChatInput');
    const rawMsg = presetText || (input ? input.value.trim() : '');
    if (!rawMsg) return;
    if (input && !presetText) input.value = '';

    const tutor = this.getDefaultTutors().find(t => t.id === this.state.selectedTutorId) || this.getDefaultTutors()[0];
    const module = this.getCurriculumModules().find(m => m.id === this.state.selectedTopicId) || this.getCurriculumModules()[0];

    this.state.messages.push({
      role: 'student',
      senderName: this.getCurrentUserName(),
      modality,
      text: rawMsg,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    });
    this.renderStudentHub();

    // 1. Check safeguarding & human escalation first
    const safety = this.evaluateSafeguarding(rawMsg);
    if (safety.escalate) {
      this.recordEscalation({
        tutor_id: tutor.id,
        subject: module.subject,
        trigger_type: safety.trigger_type,
        severity: safety.severity,
        reason: safety.reason,
        excerpt: rawMsg
      });
      this.state.teachingPhase = 'Human Educator Alerted';
      this.state.messages.push({
        role: 'tutor',
        senderName: `${tutor.name} · Safeguarding Notice`,
        modality,
        text: safety.safe_reply,
        citations: [],
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      });
      this.renderStudentHub();
      this.speakTutorText(safety.safe_reply);
      return;
    }

    // 2. Try backend AI orchestrator if available, fallback cleanly to Testing Base pedagogical engine
    let turn = null;
    if (typeof schoolModel !== 'undefined' && !schoolModel.isFrontendDemo() && this.state.activeSessionId) {
      try {
        const res = await schoolModel.safeFetch('api/ai/index.php?action=send_message', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            session_id: this.state.activeSessionId,
            tutor_id: tutor.id,
            topic_id: module.id,
            message: rawMsg,
            intent,
            modality,
            step_index: this.state.whiteboardStepIndex,
            confusion_streak: this.state.confusionStreak
          })
        });
        if (res.ok && res.data && res.data.success && res.data.response) {
          turn = res.data.response;
        }
      } catch (e) {}
    }

    if (!turn) {
      turn = this.generateLocalTutorTurn(tutor, module, rawMsg, intent);
    }

    if (turn.whiteboard) {
      this.state.currentWhiteboard = turn.whiteboard;
    }
    this.state.teachingPhase = turn.phase || 'Guided Explanation';

    this.state.messages.push({
      role: 'tutor',
      senderName: tutor.name,
      modality,
      text: turn.reply,
      citations: turn.citations || [],
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    });

    this.renderStudentHub();
    this.speakTutorText(turn.reply);
  },

  stepWhiteboard(delta) {
    const module = this.getCurriculumModules().find(m => m.id === this.state.selectedTopicId) || this.getCurriculumModules()[0];
    const steps = module.whiteboard_steps || [];
    if (!steps.length) return;
    this.state.whiteboardStepIndex = (this.state.whiteboardStepIndex + delta + steps.length) % steps.length;
    this.state.currentWhiteboard = steps[this.state.whiteboardStepIndex];
    this.renderStudentHub();
  },

  requestHumanEducatorPrompt() {
    const module = this.getCurriculumModules().find(m => m.id === this.state.selectedTopicId) || this.getCurriculumModules()[0];
    const reason = prompt(
      `Request a Human Teacher for ${module.subject} (${module.topic}):\nBriefly share what you need help with so a school educator can step in:`,
      `I would like a human teacher to review ${module.subtopic} with me.`
    );
    if (!reason) return;

    this.recordEscalation({
      tutor_id: this.state.selectedTutorId,
      subject: module.subject,
      trigger_type: 'student_requested',
      severity: 'medium',
      reason: reason.trim(),
      excerpt: (this.state.messages[this.state.messages.length - 1] || {}).text || ''
    });

    this.state.messages.push({
      role: 'tutor',
      senderName: 'Human Supervision Escalation',
      modality: 'text',
      text: `✅ **Human Educator Notified!** Your request (*"${reason.trim()}"*) has been sent to the **Staff Supervision Hub**. A qualified school teacher will review your session and follow up with you.`,
      citations: [],
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    });
    this.renderStudentHub();
  },

  recordPracticeOption(qId, optIdx) {
    this.state.practiceAnswers[qId] = optIdx;
    this.renderStudentHub();
  },

  async submitFormativePractice() {
    const module = this.getCurriculumModules().find(m => m.id === this.state.selectedTopicId) || this.getCurriculumModules()[0];
    const tutor = this.getDefaultTutors().find(t => t.id === this.state.selectedTutorId) || this.getDefaultTutors()[0];
    const qs = module.practice_questions || [];
    if (!qs.length) return;

    let correct = 0;
    qs.forEach(q => {
      if (Number(this.state.practiceAnswers[q.id]) === Number(q.answer)) correct++;
    });
    const pct = Math.round((correct / qs.length) * 100);
    this.state.practiceSubmitted = { correct, total: qs.length, score: pct };

    const studentId = this.getCurrentStudentId();
    const allProg = this._readJson(this.STORAGE_KEYS.progress, {});
    const stuList = Array.isArray(allProg[studentId]) ? allProg[studentId] : [];

    const summary = `Completed AI lesson with ${tutor.name} on "${module.topic}" (${module.class_name} ${module.subject}). Formative practice score: ${pct}% (${correct}/${qs.length}).`;
    const entry = {
      topic_id: module.id,
      topic: module.topic,
      subject: module.subject,
      class_name: module.class_name,
      concept_understanding: Math.min(100, Math.max(50, pct + 4)),
      problem_solving: Math.min(100, Math.max(45, pct)),
      knowledge_application: Math.min(100, Math.max(48, pct + 2)),
      retention_score: Math.min(100, Math.max(50, pct)),
      practice_score: pct,
      sessions_completed: 1,
      support_area: pct < 70 ? `Revisit whiteboard steps on ${module.subtopic}` : 'Strong mastery — ready for next NERDC unit',
      updated_at: new Date().toISOString()
    };

    const existingIdx = stuList.findIndex(x => x.topic_id === module.id);
    if (existingIdx >= 0) {
      entry.sessions_completed = (stuList[existingIdx].sessions_completed || 1) + 1;
      entry.practice_score = Math.max(stuList[existingIdx].practice_score || 0, pct);
      stuList[existingIdx] = entry;
    } else {
      stuList.unshift(entry);
    }
    allProg[studentId] = stuList;
    this._writeJson(this.STORAGE_KEYS.progress, allProg);

    const sessions = this._readJson(this.STORAGE_KEYS.sessions, []);
    sessions.unshift({
      id: Date.now(),
      student_id: studentId,
      student_name: this.getCurrentUserName(),
      tutor_name: tutor.name,
      class_name: module.class_name,
      subject: module.subject,
      topic: module.topic,
      practice_score: pct,
      concise_summary: summary,
      ended_at: new Date().toISOString()
    });
    this._writeJson(this.STORAGE_KEYS.sessions, sessions.slice(0, 40));

    if (typeof schoolModel !== 'undefined' && !schoolModel.isFrontendDemo()) {
      schoolModel.safeFetch('api/ai/index.php?action=submit_assessment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ session_id: this.state.activeSessionId, topic_id: module.id, practice_score: pct, summary })
      }).catch(() => {});
    }

    this.renderStudentHub();
  },

  /* ------------------------------------------------------------------------
     6. STUDENT PORTAL RENDERER (STRICTLY STUDENT-ONLY)
     ------------------------------------------------------------------------ */
  renderStudentHub() {
    const mount = document.getElementById('studentAiSchoolMount');
    if (!mount) return;

    const gov = this.getGovernanceSettings();
    const tutors = this.getDefaultTutors().filter(t => t.is_active);
    const activeTutor = tutors.find(t => t.id === this.state.selectedTutorId) || tutors[0] || this.getDefaultTutors()[0];
    const modulesForLevel = this.getAuthorizedModulesForStudent(this.state.selectedLevel);
    const activeModule = this.getCurriculumModules().find(m => m.id === this.state.selectedTopicId) || modulesForLevel[0] || this.getCurriculumModules()[0];
    const wb = this.state.currentWhiteboard || (activeModule.whiteboard_steps && activeModule.whiteboard_steps[0]) || { title: activeModule.topic, equation: activeModule.subtopic, note: '' };

    const tab = this.state.studentSubTab;
    let bodyHtml = '';

    if (tab === 'tutors') {
      bodyHtml = `
        <section class="card" style="margin-bottom:1.2rem;">
          <div class="section-heading">
            <div>
              <p class="eyebrow">NIGERIAN AI DIGITAL EDUCATOR LIBRARY</p>
              <h2>Choose Your AI Tutor & Education Level</h2>
            </div>
            <div style="display:flex; gap:.4rem; flex-wrap:wrap;">
              ${['Primary', 'JSS', 'SSS'].map(lvl => `
                <button type="button" class="tab ${this.state.selectedLevel === lvl ? 'active' : ''}" onclick="NigerianAISchool.selectLevelFilter('${lvl}')">
                  ${lvl === 'Primary' ? 'Primary 1–6' : (lvl === 'JSS' ? 'JSS 1–3' : 'SSS 1–3')}
                </button>
              `).join('')}
            </div>
          </div>
          <p class="section-description" style="margin-bottom:1rem;">Each photorealistic digital educator is clearly identified as AI, speaks natural Nigerian English, and teaches from NERDC-aligned school modules under human educator supervision.</p>

          <div class="ai-tutor-grid">
            ${tutors.map(t => {
              const isSelected = t.id === activeTutor.id;
              return `
                <div class="ai-tutor-card ${isSelected ? 'selected' : ''}" onclick="NigerianAISchool.selectTutorAndStart('${t.id}')">
                  <div class="ai-tutor-photo-wrap">
                    <img class="ai-tutor-photo" src="${this.escapeHtml(this.resolveTutorImage(t.avatar_url))}" alt="${this.escapeHtml(t.name)}" loading="lazy">
                    <span class="ai-tutor-ai-tag">🤖 AI DIGITAL EDUCATOR</span>
                    ${isSelected ? '<span class="ai-tutor-selected-pill">✓ Active Tutor</span>' : ''}
                  </div>
                  <div class="ai-tutor-body">
                    <h3 class="ai-tutor-name">${this.escapeHtml(t.name)}</h3>
                    <div class="ai-tutor-role">${this.escapeHtml(t.role_badge)}</div>
                    <div class="ai-tutor-heritage">🌍 ${this.escapeHtml(t.heritage)}</div>
                    <p class="ai-tutor-desc">${this.escapeHtml(t.teaching_style)}</p>
                    <div class="ai-tutor-levels">
                      ${t.approved_levels.map(l => `<span class="badge badge-blue" style="font-size:.66rem;">${this.escapeHtml(l)}</span>`).join('')}
                      ${t.approved_subjects.slice(0, 3).map(s => `<span class="badge badge-gold" style="font-size:.66rem;">${this.escapeHtml(s)}</span>`).join('')}
                    </div>
                    <button type="button" class="btn-sm btn-primary" style="margin-top:.55rem; width:100%; justify-content:center;">
                      Enter Classroom with ${this.escapeHtml(t.name.split(' ')[1] || t.name)} →
                    </button>
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        </section>
      `;
    } else if (tab === 'practice') {
      const qs = activeModule.practice_questions || [];
      const sub = this.state.practiceSubmitted;
      bodyHtml = `
        <section class="card">
          <div class="section-heading">
            <div>
              <p class="eyebrow">FORMATIVE AI PRACTICE & CHECKS</p>
              <h2>${this.escapeHtml(activeModule.class_name)} ${this.escapeHtml(activeModule.subject)}: ${this.escapeHtml(activeModule.topic)}</h2>
            </div>
            <span class="badge badge-gold" style="font-size:.74rem;">Formative Practice Score · Not Official School Grade</span>
          </div>
          <p class="section-description" style="margin-bottom:1.1rem;">AI-guided practice measures your concept understanding and problem-solving growth. Official school grades and promotion decisions always remain with your human educators.</p>

          ${sub ? `
            <div style="padding:1rem 1.2rem; border-radius:14px; margin-bottom:1.2rem; background:rgba(16,185,129,.1); border:1.5px solid rgba(16,185,129,.35); display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:.8rem;">
              <div>
                <strong style="font-size:1.05rem; color:var(--text);">🎯 Formative Practice Score: ${sub.score}% (${sub.correct} / ${sub.total} Correct)</strong>
                <p style="margin:.2rem 0 0; font-size:.82rem; color:var(--muted);">Saved to your AI Learning Progress profile alongside a concise session summary.</p>
              </div>
              <button type="button" class="btn-sm btn-primary" onclick="NigerianAISchool.switchStudentSubTab('progress')">View Learning Progress →</button>
            </div>
          ` : ''}

          <div style="display:grid; gap:1rem;">
            ${qs.map((q, qIdx) => {
              const chosen = this.state.practiceAnswers[q.id];
              return `
                <div style="padding:1.1rem; border-radius:14px; border:1px solid var(--border); background:var(--bg);">
                  <strong style="display:block; margin-bottom:.65rem; color:var(--text); font-size:.94rem;">Q${qIdx + 1}. ${this.escapeHtml(q.question)}</strong>
                  <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(210px, 1fr)); gap:.5rem;">
                    ${q.options.map((opt, oIdx) => {
                      const isPicked = Number(chosen) === oIdx;
                      const showResult = !!sub;
                      let borderCol = isPicked ? 'var(--primary)' : 'var(--border)';
                      let bgCol = isPicked ? 'rgba(15,104,86,.12)' : 'var(--card)';
                      if (showResult && oIdx === q.answer) {
                        borderCol = '#10b981';
                        bgCol = 'rgba(16,185,129,.16)';
                      } else if (showResult && isPicked && oIdx !== q.answer) {
                        borderCol = '#ef4444';
                        bgCol = 'rgba(239,68,68,.12)';
                      }
                      return `
                        <button type="button" onclick="NigerianAISchool.recordPracticeOption('${q.id}', ${oIdx})" style="text-align:left; padding:.68rem .85rem; border-radius:10px; border:1.5px solid ${borderCol}; background:${bgCol}; color:var(--text); font-weight:650; font-size:.84rem; cursor:pointer;">
                          <strong>${String.fromCharCode(65 + oIdx)}.</strong> ${this.escapeHtml(opt)}
                        </button>
                      `;
                    }).join('')}
                  </div>
                  ${sub ? `
                    <div style="margin-top:.65rem; padding:.6rem .85rem; border-radius:10px; background:var(--card); border-left:3px solid var(--primary); font-size:.82rem; color:var(--text);">
                      <strong>Tutor Marking Guide:</strong> ${this.escapeHtml(q.explanation)}
                    </div>
                  ` : ''}
                </div>
              `;
            }).join('')}
          </div>

          <div style="margin-top:1.2rem; display:flex; gap:.75rem; flex-wrap:wrap;">
            <button type="button" class="btn-primary" style="width:auto; padding:.75rem 1.6rem;" onclick="NigerianAISchool.submitFormativePractice()">✓ Submit Formative Practice Check</button>
            <button type="button" class="btn-sm btn-sm-outline" onclick="NigerianAISchool.switchStudentSubTab('classroom')">← Return to Live AI Tutor</button>
          </div>
        </section>
      `;
    } else if (tab === 'progress') {
      const studentId = this.getCurrentStudentId();
      const allProg = this._readJson(this.STORAGE_KEYS.progress, {});
      const list = Array.isArray(allProg[studentId]) ? allProg[studentId] : [];
      const sessions = this._readJson(this.STORAGE_KEYS.sessions, []).filter(s => Number(s.student_id) === Number(studentId));

      bodyHtml = `
        <section class="card" style="margin-bottom:1.2rem;">
          <div class="section-heading">
            <div>
              <p class="eyebrow">OBJECTIVE-BASED LEARNING PROGRESS</p>
              <h2>My AI Mastery Indicators & Concise Summaries</h2>
            </div>
            <span class="badge badge-blue">${list.length} Curriculum Unit${list.length === 1 ? '' : 's'} Tracked</span>
          </div>
          <p class="section-description" style="margin-bottom:1rem;">Tracks concept understanding, independent problem solving, application, and retention rather than mere screen minutes. All scores below are formative practice indicators.</p>

          ${list.length === 0 ? `
            <div class="empty-state" style="padding:2rem; text-align:center;">
              Complete a short topic check in the <strong>Practice & Assessment</strong> tab to generate your first objective mastery profile!
            </div>
          ` : `
            <div style="display:grid; gap:.9rem;">
              ${list.map(item => `
                <div style="padding:1.1rem; border-radius:15px; border:1px solid var(--border); background:var(--bg);">
                  <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:.5rem; margin-bottom:.65rem;">
                    <div>
                      <span class="badge badge-gold">${this.escapeHtml(item.class_name)} · ${this.escapeHtml(item.subject)}</span>
                      <strong style="font-size:.98rem; color:var(--text); margin-left:.45rem;">${this.escapeHtml(item.topic)}</strong>
                    </div>
                    <span class="badge badge-green">Formative Mastery: ${item.practice_score}% · ${item.sessions_completed} Session${item.sessions_completed === 1 ? '' : 's'}</span>
                  </div>
                  <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(180px, 1fr)); gap:.75rem; margin-bottom:.6rem;">
                    <div>
                      <div style="display:flex; justify-content:space-between; font-size:.75rem; font-weight:700; margin-bottom:.25rem;"><span>Concept Understanding</span><span>${item.concept_understanding}%</span></div>
                      <div class="ai-progress-bar-track"><div class="ai-progress-bar-fill" style="width:${item.concept_understanding}%;"></div></div>
                    </div>
                    <div>
                      <div style="display:flex; justify-content:space-between; font-size:.75rem; font-weight:700; margin-bottom:.25rem;"><span>Problem Solving</span><span>${item.problem_solving}%</span></div>
                      <div class="ai-progress-bar-track"><div class="ai-progress-bar-fill" style="width:${item.problem_solving}%;"></div></div>
                    </div>
                    <div>
                      <div style="display:flex; justify-content:space-between; font-size:.75rem; font-weight:700; margin-bottom:.25rem;"><span>Knowledge Application</span><span>${item.knowledge_application}%</span></div>
                      <div class="ai-progress-bar-track"><div class="ai-progress-bar-fill" style="width:${item.knowledge_application}%;"></div></div>
                    </div>
                  </div>
                  <small style="color:var(--muted); font-weight:600;">📌 Recommended Focus: ${this.escapeHtml(item.support_area)}</small>
                </div>
              `).join('')}
            </div>
          `}
        </section>

        ${sessions.length > 0 ? `
          <section class="card">
            <h3 style="margin-bottom:.75rem;">Concise Lesson Summaries (NDPA Data-Minimised Log)</h3>
            <div style="display:grid; gap:.6rem;">
              ${sessions.slice(0, 8).map(s => `
                <div style="padding:.8rem 1rem; border-radius:12px; border:1px solid var(--border); background:var(--bg); display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:.5rem;">
                  <div>
                    <strong style="font-size:.86rem; color:var(--text);">${this.escapeHtml(s.subject)} — ${this.escapeHtml(s.topic)}</strong>
                    <p style="margin:.15rem 0 0; font-size:.79rem; color:var(--muted);">${this.escapeHtml(s.concise_summary)}</p>
                  </div>
                  <span class="badge badge-blue">${s.practice_score}% Formative</span>
                </div>
              `).join('')}
            </div>
          </section>
        ` : ''}
      `;
    } else {
      // Main Live Virtual Classroom View
      const steps = activeModule.whiteboard_steps || [];
      bodyHtml = `
        <!-- Lesson Topic & Level Selector Bar -->
        <div class="card" style="padding:.9rem 1.1rem; margin-bottom:1.1rem; display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:.8rem;">
          <div style="display:flex; align-items:center; gap:.65rem; flex-wrap:wrap; flex:1;">
            <label style="font-size:.78rem; font-weight:800; color:var(--muted);">LEVEL:
              <select onchange="NigerianAISchool.selectLevelFilter(this.value)" style="margin-left:.3rem; padding:.42rem .7rem; border-radius:9px; border:1px solid var(--border); background:var(--bg); font-weight:700;">
                <option value="Primary" ${this.state.selectedLevel === 'Primary' ? 'selected' : ''}>Primary 1–6</option>
                <option value="JSS" ${this.state.selectedLevel === 'JSS' ? 'selected' : ''}>JSS 1–3</option>
                <option value="SSS" ${this.state.selectedLevel === 'SSS' ? 'selected' : ''}>SSS 1–3</option>
              </select>
            </label>
            <label style="font-size:.78rem; font-weight:800; color:var(--muted); flex:1; min-width:230px;">LESSON MODULE:
              <select onchange="NigerianAISchool.changeLessonTopic(this.value)" style="margin-left:.3rem; width:min(100%, 420px); padding:.42rem .75rem; border-radius:9px; border:1px solid var(--border); background:var(--bg); font-weight:700;">
                ${modulesForLevel.map(m => `
                  <option value="${m.id}" ${m.id === activeModule.id ? 'selected' : ''}>${this.escapeHtml(m.class_name)} · ${this.escapeHtml(m.subject)} — ${this.escapeHtml(m.topic)}</option>
                `).join('')}
              </select>
            </label>
          </div>
          <div style="display:flex; gap:.45rem; flex-wrap:wrap;">
            <button type="button" class="btn-sm btn-sm-outline" onclick="NigerianAISchool.switchStudentSubTab('tutors')">👩🏾‍🏫 Switch AI Tutor</button>
            <button type="button" class="btn-sm btn-primary" onclick="NigerianAISchool.startNewLessonSession(true)">🔄 Restart & Speak Intro</button>
          </div>
        </div>

        <div class="ai-classroom-grid">
          <!-- LEFT COLUMN: Photorealistic Nigerian AI Tutor Stage + Lesson Objectives -->
          <div style="display:grid; gap:1rem;">
            <div class="ai-avatar-stage-card">
              <div class="ai-avatar-viewport ${this.state.isSpeaking ? 'is-speaking' : ''} ${this.state.isListening ? 'is-listening' : ''}" id="aiAvatarViewport">
                <img class="ai-avatar-live-img" src="${this.escapeHtml(this.resolveTutorImage(activeTutor.avatar_url))}" alt="${this.escapeHtml(activeTutor.name)}">
                <div class="ai-stage-top-overlays">
                  <span class="ai-stage-badge">🤖 AI DIGITAL EDUCATOR</span>
                  <span class="ai-stage-phase-pill" id="aiStagePhasePill">${this.escapeHtml(this.state.teachingPhase)}</span>
                </div>
                <div class="ai-stage-bottom-bar">
                  <div>
                    <strong style="display:block; font-size:1.02rem; color:#ffffff;">${this.escapeHtml(activeTutor.name)}</strong>
                    <small style="color:#cbd5e1; font-size:.74rem;">${this.escapeHtml(activeTutor.role_badge)}</small>
                  </div>
                  <div class="ai-voice-waveform" title="Tutor Voice Activity" aria-hidden="true">
                    <span></span><span></span><span></span><span></span><span></span><span></span>
                  </div>
                </div>
              </div>

              <div class="ai-stage-controls-panel">
                <div class="ai-voice-btn-row">
                  <button type="button" class="ai-mic-btn ${this.state.isListening ? 'recording' : ''}" id="aiMicToggleBtn" onclick="NigerianAISchool.toggleVoiceListening()">
                    ${this.state.isListening ? '⏹️ Stop Listening (Send)' : '🎙️ Speak to Tutor'}
                  </button>
                  <button type="button" class="ai-ctrl-chip" onclick="NigerianAISchool.interruptTutorSpeech()" title="Interrupt tutor speech immediately">
                    ✋ Interrupt
                  </button>
                  <button type="button" class="ai-ctrl-chip" onclick="NigerianAISchool.toggleSpeakerMute()" title="Mute or unmute AI tutor voice">
                    ${this.state.speakerMuted ? '🔇 Unmute Voice' : '🔊 Voice On'}
                  </button>
                </div>
                <div style="display:flex; justify-content:space-between; align-items:center; font-size:.72rem; color:#cbd5e1;">
                  <span>📷 Student Camera: <strong>Off (Never Required)</strong></span>
                  <span>Limit: ${gov.daily_minutes_per_student} mins/day</span>
                </div>
              </div>
            </div>

            <!-- Lesson Objectives & Approved NERDC Source Card -->
            <section class="card" style="padding:1rem 1.15rem;">
              <p class="eyebrow" style="margin-bottom:.25rem;">NERDC LESSON PANEL · ${this.escapeHtml(activeModule.class_name)}</p>
              <h3 style="font-size:1rem; margin-bottom:.5rem;">${this.escapeHtml(activeModule.topic)}</h3>
              <ul style="padding-left:1.15rem; margin:0 0 .75rem; font-size:.81rem; color:var(--text); display:grid; gap:.3rem;">
                ${activeModule.learning_objectives.map(o => `<li>${this.escapeHtml(o)}</li>`).join('')}
              </ul>
              <div style="padding:.55rem .75rem; border-radius:10px; background:var(--bg); border:1px solid var(--border); font-size:.73rem; color:var(--muted);">
                <strong>📚 Approved Source:</strong> ${this.escapeHtml(activeModule.source_reference)} (${this.escapeHtml(activeModule.curriculum_version)}) · <em>${this.escapeHtml(activeModule.licence_status)}</em>
              </div>
            </section>
          </div>

          <!-- RIGHT COLUMN: Interactive Whiteboard + Conversational Tutor Dialogue -->
          <div style="display:grid; gap:1rem;">
            <!-- Interactive Digital Whiteboard -->
            <div class="ai-whiteboard-card">
              <div class="ai-wb-header">
                <div>
                  <span style="font-size:.68rem; text-transform:uppercase; letter-spacing:.12em; color:#94a3b8; font-weight:800; display:block;">INTERACTIVE DIGITAL WHITEBOARD</span>
                  <span class="ai-wb-title">${this.escapeHtml(wb.title || activeModule.topic)}</span>
                </div>
                <div style="display:flex; align-items:center; gap:.4rem;">
                  <span class="badge badge-gold" style="font-size:.7rem;">Step ${Math.min(steps.length, this.state.whiteboardStepIndex + 1)} of ${Math.max(1, steps.length)}</span>
                  <button type="button" class="ai-ctrl-chip" onclick="NigerianAISchool.stepWhiteboard(-1)" title="Previous whiteboard step">◀ Prev</button>
                  <button type="button" class="ai-ctrl-chip" onclick="NigerianAISchool.stepWhiteboard(1)" title="Next whiteboard step">Next ▶</button>
                </div>
              </div>
              <div class="ai-wb-equation">${this.escapeHtml(wb.equation || activeModule.subtopic)}</div>
              <div class="ai-wb-note">📌 ${this.escapeHtml(wb.note || '')}</div>
            </div>

            <!-- Live Spoken & Text Conversation Card -->
            <div class="ai-chat-card">
              <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:.5rem; padding-bottom:.6rem; margin-bottom:.5rem; border-bottom:1px solid var(--border);">
                <strong style="font-size:.9rem; color:var(--text);">💬 Live Lesson Conversation (Voice & Text)</strong>
                <button type="button" class="btn-sm btn-sm-outline" onclick="NigerianAISchool.switchStudentSubTab('practice')" style="font-size:.75rem;">
                  📝 Open Topic Practice Quiz →
                </button>
              </div>

              <div class="ai-dialogue-stream" id="aiDialogueStream">
                ${this.state.messages.map(m => `
                  <div class="ai-msg-bubble ${m.role === 'student' ? 'student' : 'tutor'}">
                    <div class="ai-msg-meta">
                      <span>${m.role === 'student' ? '🧑🏾‍🎓 You' : `🤖 ${this.escapeHtml(m.senderName)}`}</span>
                      <span>• ${m.modality === 'voice' ? '🎙️ Spoken' : '⌨️ Text'}</span>
                      <span>• ${this.escapeHtml(m.time || '')}</span>
                    </div>
                    <div>${this.formatRichText(m.text)}</div>
                    ${(m.citations && m.citations.length > 0) ? `
                      <div class="ai-citation-tag">📖 Grounded in: ${this.escapeHtml(m.citations[0].source)} (${this.escapeHtml(m.citations[0].version)})</div>
                    ` : ''}
                  </div>
                `).join('')}
              </div>

              <!-- Quick Student Pedagogical & Safeguarding Controls -->
              <div class="ai-quick-prompts">
                <button type="button" class="ai-prompt-chip" onclick="NigerianAISchool.sendStudentMessage(null, 'simpler', 'text', 'Please explain this in a simpler way with an everyday Nigerian example.')">💡 Simpler Example</button>
                <button type="button" class="ai-prompt-chip" onclick="NigerianAISchool.sendStudentMessage(null, 'whiteboard', 'text', 'Walk me through the next worked step on the whiteboard.')">📐 Next Whiteboard Step</button>
                <button type="button" class="ai-prompt-chip" onclick="NigerianAISchool.sendStudentMessage(null, 'check', 'text', 'Check my understanding with a short practice question.')">🎯 Test My Understanding</button>
                <button type="button" class="ai-prompt-chip escalate" onclick="NigerianAISchool.requestHumanEducatorPrompt()">🧑‍🏫 Request Human Teacher</button>
              </div>

              <form class="ai-composer-row" onsubmit="NigerianAISchool.sendStudentMessage(event, 'chat', 'text')">
                <input type="text" id="aiStudentChatInput" placeholder="Ask ${this.escapeHtml(activeTutor.name)} anything, reply A/B/C/D, or tap 🎙️ Speak..." autocomplete="off">
                <button type="submit" class="btn-primary" style="width:auto; min-height:46px; padding:0 1.25rem;">Send →</button>
              </form>
            </div>
          </div>
        </div>
      `;
    }

    mount.innerHTML = `
      <div class="ai-disclosure-banner">
        <div class="ai-disclosure-pills">
          <span class="ai-pill-verified">🤖 Verified AI Digital Educators</span>
          <span class="ai-pill-sandbox">🧪 Testing Base Sandbox (${gov.operating_mode === 'testing_sandbox' ? 'Active' : 'Hybrid'})</span>
          <span class="ai-pill-privacy">🔒 Camera Off · Human-Supervised (NDPA 2023)</span>
        </div>
        <small style="font-weight:700; color:var(--muted);">Intelligent Learning. Nigerian Identity. Education Without Limits.</small>
      </div>

      <div class="ai-hub-tabs" role="tablist">
        <button type="button" class="ai-hub-tab ${tab === 'classroom' ? 'active' : ''}" onclick="NigerianAISchool.switchStudentSubTab('classroom')">🏫 Virtual Classroom</button>
        <button type="button" class="ai-hub-tab ${tab === 'tutors' ? 'active' : ''}" onclick="NigerianAISchool.switchStudentSubTab('tutors')">👩🏾‍🏫 Nigerian AI Tutors (4)</button>
        <button type="button" class="ai-hub-tab ${tab === 'practice' ? 'active' : ''}" onclick="NigerianAISchool.switchStudentSubTab('practice')">📝 Practice & Assessment</button>
        <button type="button" class="ai-hub-tab ${tab === 'progress' ? 'active' : ''}" onclick="NigerianAISchool.switchStudentSubTab('progress')">📈 My Learning Progress</button>
      </div>

      ${bodyHtml}
    `;

    const stream = document.getElementById('aiDialogueStream');
    if (stream) stream.scrollTop = stream.scrollHeight;
  },

  /* ------------------------------------------------------------------------
     7. STAFF PORTAL SUPERVISION HUB (STRICTLY STAFF-ONLY)
     ------------------------------------------------------------------------ */
  async renderStaffSupervisionHub() {
    const mount = document.getElementById('staffAiSupervisionMount');
    if (!mount) return;

    let escalations = this._readJson(this.STORAGE_KEYS.escalations, []);
    let sessions = this._readJson(this.STORAGE_KEYS.sessions, []);
    const modules = this.getCurriculumModules();

    if (typeof schoolModel !== 'undefined' && !schoolModel.isFrontendDemo()) {
      try {
        const res = await schoolModel.safeFetch('api/ai/index.php?action=supervision_dashboard');
        if (res.ok && res.data && res.data.success) {
          if (Array.isArray(res.data.escalations) && res.data.escalations.length > 0) {
            escalations = res.data.escalations;
          }
        }
      } catch (e) {}
    }

    const openCount = escalations.filter(e => e.status !== 'resolved').length;

    mount.innerHTML = `
      <div class="ai-disclosure-banner">
        <div class="ai-disclosure-pills">
          <span class="ai-pill-verified">🧑‍🏫 Human Educator Supervision & Safeguarding Hub</span>
          <span class="ai-pill-sandbox">🧪 Testing Base Mode</span>
        </div>
        <span class="badge ${openCount > 0 ? 'badge-red' : 'badge-green'}">${openCount} Open Escalation${openCount === 1 ? '' : 's'}</span>
      </div>

      <div class="stats-grid" style="grid-template-columns:repeat(auto-fit, minmax(200px, 1fr)); margin-bottom:1.25rem;">
        <div class="stat-card">
          <div class="label">Open Student Escalations</div>
          <div class="value" style="font-size:1.8rem; font-weight:900; color:${openCount > 0 ? 'var(--danger)' : 'var(--success)'};">${openCount}</div>
          <div class="hint">Safeguarding & academic help requests</div>
        </div>
        <div class="stat-card">
          <div class="label">Reviewed NERDC Modules</div>
          <div class="value" style="font-size:1.8rem; font-weight:900; color:var(--primary);">${modules.filter(m => m.approval_status === 'approved').length} / ${modules.length}</div>
          <div class="hint">Educator-approved lesson knowledge base</div>
        </div>
        <div class="stat-card">
          <div class="label">Recorded AI Lesson Summaries</div>
          <div class="value" style="font-size:1.8rem; font-weight:900; color:var(--text);">${sessions.length}</div>
          <div class="hint">Formative practice logs (non-official grades)</div>
        </div>
      </div>

      <!-- Escalations Queue -->
      <section class="card" style="margin-bottom:1.25rem;">
        <div class="section-heading">
          <div>
            <p class="eyebrow">SAFEGUARDING & PASTORAL OVERSIGHT (SECTION 13)</p>
            <h2>Flagged AI Sessions & Student Human-Help Requests</h2>
          </div>
          <button type="button" class="btn-sm btn-sm-outline" onclick="NigerianAISchool.seedSampleEscalationForTest()">+ Simulate Test Escalation</button>
        </div>
        <p class="section-description" style="margin-bottom:1rem;">AI tutors never make high-stakes academic, disciplinary, or diagnostic decisions. Authorised staff review flagged conversations and support students directly.</p>

        ${escalations.length === 0 ? `
          <div class="empty-state">No open safeguarding or human-help escalations right now. Click "+ Simulate Test Escalation" or request help from the Student Virtual Classroom to test the workflow.</div>
        ` : `
          <div style="display:grid; gap:.8rem;">
            ${escalations.map(e => `
              <div style="padding:1rem 1.1rem; border-radius:14px; border:1.5px solid ${e.status === 'resolved' ? 'var(--border)' : 'rgba(220,38,38,.4)'}; background:var(--bg); display:flex; justify-content:space-between; align-items:flex-start; flex-wrap:wrap; gap:.8rem;">
                <div style="flex:1; min-width:240px;">
                  <div style="display:flex; gap:.45rem; align-items:center; flex-wrap:wrap; margin-bottom:.35rem;">
                    <span class="badge ${e.severity === 'critical' || e.severity === 'high' ? 'badge-red' : 'badge-gold'}">${this.escapeHtml((e.severity || 'medium').toUpperCase())}</span>
                    <span class="badge badge-blue">${this.escapeHtml(e.trigger_type || 'student_requested')}</span>
                    <strong style="color:var(--text);">${this.escapeHtml(e.student_name)} · ${this.escapeHtml(e.subject)}</strong>
                  </div>
                  <p style="margin:0 0 .35rem; font-size:.86rem; color:var(--text);">${this.escapeHtml(e.reason)}</p>
                  ${e.excerpt ? `<small style="display:block; color:var(--muted); font-style:italic;">Student excerpt: "${this.escapeHtml(e.excerpt)}"</small>` : ''}
                  ${e.resolution_notes ? `<small style="display:block; margin-top:.35rem; color:var(--success); font-weight:700;">✓ Educator Resolution: ${this.escapeHtml(e.resolution_notes)}</small>` : ''}
                </div>
                <div>
                  ${e.status === 'resolved'
                    ? '<span class="badge badge-green">✓ Resolved</span>'
                    : `<button type="button" class="btn-sm btn-primary" onclick="NigerianAISchool.resolveStaffEscalation(${e.id})">Review & Resolve</button>`}
                </div>
              </div>
            `).join('')}
          </div>
        `}
      </section>

      <!-- Educator Curriculum Approval & Quality Review -->
      <section class="card">
        <div class="section-heading">
          <div>
            <p class="eyebrow">CURRICULUM QUALITY ASSURANCE (SECTION 6)</p>
            <h2>NERDC Lesson Modules & Educator Approval Status</h2>
          </div>
        </div>
        <div style="overflow-x:auto;">
          <table class="school-table" style="width:100%;">
            <thead>
              <tr>
                <th>Class & Level</th>
                <th>Subject</th>
                <th>Topic & NERDC Reference</th>
                <th>Version</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              ${modules.map(m => `
                <tr>
                  <td><strong>${this.escapeHtml(m.class_name)}</strong> <small style="color:var(--muted);">(${this.escapeHtml(m.education_level)})</small></td>
                  <td>${this.escapeHtml(m.subject)}</td>
                  <td>
                    <strong>${this.escapeHtml(m.topic)}</strong>
                    <small style="display:block; color:var(--muted);">${this.escapeHtml(m.source_reference)}</small>
                  </td>
                  <td><span class="badge badge-blue">${this.escapeHtml(m.curriculum_version)}</span></td>
                  <td><span class="badge ${m.approval_status === 'approved' ? 'badge-green' : 'badge-gold'}">${this.escapeHtml(m.approval_status.toUpperCase())}</span></td>
                  <td>
                    <button type="button" class="btn-sm btn-sm-outline" onclick="NigerianAISchool.toggleModuleApproval('${m.id}')">
                      ${m.approval_status === 'approved' ? 'Pause Module' : 'Approve Module'}
                    </button>
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </section>
    `;
  },

  seedSampleEscalationForTest() {
    this.recordEscalation({
      tutor_id: 'tutor-adaeze',
      subject: 'Mathematics',
      trigger_type: 'student_requested',
      severity: 'medium',
      reason: 'Test Student requested a human Mathematics teacher to verify quadratic word-problem setup.',
      excerpt: 'Can my class teacher check how I formed 2x² + 5x − 3 = 0?'
    });
    this.renderStaffSupervisionHub();
  },

  resolveStaffEscalation(id) {
    const note = prompt('Enter educator follow-up / safeguarding resolution note:', 'Reviewed session with student and provided 1-on-1 pastoral & academic guidance.');
    if (!note) return;
    const all = this._readJson(this.STORAGE_KEYS.escalations, []);
    const updated = all.map(e => Number(e.id) === Number(id) ? { ...e, status: 'resolved', resolution_notes: note.trim(), resolved_at: new Date().toISOString() } : e);
    this._writeJson(this.STORAGE_KEYS.escalations, updated);

    if (typeof schoolModel !== 'undefined' && !schoolModel.isFrontendDemo()) {
      schoolModel.safeFetch('api/ai/index.php?action=resolve_escalation', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ escalation_id: id, status: 'resolved', resolution_notes: note.trim() })
      }).catch(() => {});
    }
    this.renderStaffSupervisionHub();
  },

  toggleModuleApproval(moduleId) {
    const map = this._readJson(this.STORAGE_KEYS.curriculumApprovals, {});
    const current = map[moduleId] || 'approved';
    map[moduleId] = current === 'approved' ? 'draft' : 'approved';
    this._writeJson(this.STORAGE_KEYS.curriculumApprovals, map);
    this.renderStaffSupervisionHub();
  },

  /* ------------------------------------------------------------------------
     8. ADMIN PORTAL AI GOVERNANCE & COST SIMULATOR (STRICTLY ADMIN-ONLY)
     ------------------------------------------------------------------------ */
  renderAdminGovernanceHub() {
    const mount = document.getElementById('adminAiGovernanceMount');
    if (!mount) return;

    const gov = this.getGovernanceSettings();
    const tutors = this.getDefaultTutors();
    const sessions = this._readJson(this.STORAGE_KEYS.sessions, []);
    const escalations = this._readJson(this.STORAGE_KEYS.escalations, []);

    const simN = Number(this.state.costStudentsSim) || 50;
    // Blueprint Section 15 realistic concurrency & monthly cost estimator (Testing Sandbox = $0; Text + Chained TTS vs Live Streaming Avatar)
    const textVoiceMonthlyUsd = (simN * 20 * 0.045).toFixed(2);
    const liveAvatarMonthlyUsd = (simN * 20 * 0.65).toFixed(2);

    mount.innerHTML = `
      <div class="ai-disclosure-banner">
        <div class="ai-disclosure-pills">
          <span class="ai-pill-verified">🛡️ AI School Architecture, Tutor Governance & Cost Control</span>
          <span class="ai-pill-sandbox">Mode: ${gov.operating_mode === 'testing_sandbox' ? 'Testing Base Sandbox ($0 API Spend)' : 'Live Provider Hybrid'}</span>
        </div>
        <span class="badge badge-gold">Zero Frontend Secret Exposure · NDPA 2023</span>
      </div>

      <!-- Nigerian AI Tutor Roster Management -->
      <section class="card" style="margin-bottom:1.25rem;">
        <div class="section-heading">
          <div>
            <p class="eyebrow">CENTRAL TEACHING ENGINE ROSTER (SECTIONS 4 & 5)</p>
            <h2>Photorealistic Nigerian AI Educator Configurations</h2>
          </div>
          <span class="badge badge-green">${tutors.filter(t => t.is_active).length} Active Tutors</span>
        </div>
        <div class="ai-tutor-grid">
          ${tutors.map(t => `
            <div class="ai-tutor-card" style="cursor:default;">
              <div class="ai-tutor-photo-wrap">
                <img class="ai-tutor-photo" src="${this.escapeHtml(this.resolveTutorImage(t.avatar_url))}" alt="${this.escapeHtml(t.name)}" loading="lazy">
                <span class="ai-tutor-ai-tag">🤖 AI EDUCATOR</span>
                <span class="ai-tutor-selected-pill" style="background:${t.is_active ? '#10b981' : '#64748b'};">${t.is_active ? 'Enabled' : 'Disabled'}</span>
              </div>
              <div class="ai-tutor-body">
                <h3 class="ai-tutor-name">${this.escapeHtml(t.name)}</h3>
                <div class="ai-tutor-role">${this.escapeHtml(t.role_badge)}</div>
                <div class="ai-tutor-heritage">🌍 ${this.escapeHtml(t.heritage)}</div>
                <p class="ai-tutor-desc">${this.escapeHtml(t.teaching_style)}</p>
                <button type="button" class="btn-sm ${t.is_active ? 'btn-sm-outline' : 'btn-primary'}" onclick="NigerianAISchool.adminToggleTutor('${t.id}')">
                  ${t.is_active ? 'Pause Tutor Availability' : 'Enable Tutor'}
                </button>
              </div>
            </div>
          `).join('')}
        </div>
      </section>

      <!-- Usage Limits, NDPA Retention & Concurrency Cost Simulator -->
      <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(320px, 1fr)); gap:1.2rem;">
        <section class="card">
          <p class="eyebrow">USAGE QUOTAS & NDPA 2023 RETENTION (SECTIONS 14 & 15)</p>
          <h3 style="margin:.25rem 0 .9rem;">Session Limits & Safety Policy</h3>
          <form onsubmit="NigerianAISchool.saveAdminGovernance(event)" style="display:grid; gap:.75rem;">
            <label style="font-size:.82rem; font-weight:700;">Operating Environment
              <select id="aiGovMode" style="width:100%; margin-top:.25rem; padding:.58rem; border-radius:10px; border:1px solid var(--border); background:var(--bg);">
                <option value="testing_sandbox" ${gov.operating_mode === 'testing_sandbox' ? 'selected' : ''}>Testing Base Sandbox (Local + Server NERDC Engine — $0 Cost)</option>
                <option value="live_hybrid" ${gov.operating_mode === 'live_hybrid' ? 'selected' : ''}>Live Provider Hybrid (Uses Server Env API Keys When Set)</option>
              </select>
            </label>
            <div style="display:grid; grid-template-columns:1fr 1fr; gap:.65rem;">
              <label style="font-size:.8rem; font-weight:700;">Daily Minutes / Student
                <input type="number" id="aiGovDailyMin" min="10" max="240" value="${gov.daily_minutes_per_student}" style="width:100%; margin-top:.25rem; padding:.55rem;">
              </label>
              <label style="font-size:.8rem; font-weight:700;">Max Concurrent Classes
                <input type="number" id="aiGovMaxConc" min="5" max="1000" value="${gov.max_concurrent_sessions}" style="width:100%; margin-top:.25rem; padding:.55rem;">
              </label>
            </div>
            <div style="display:grid; grid-template-columns:1fr 1fr; gap:.65rem;">
              <label style="font-size:.8rem; font-weight:700;">Idle Timeout (Mins)
                <input type="number" id="aiGovTimeout" min="5" max="120" value="${gov.session_timeout_minutes}" style="width:100%; margin-top:.25rem; padding:.55rem;">
              </label>
              <label style="font-size:.8rem; font-weight:700;">Log Retention (Days)
                <input type="number" id="aiGovRetention" min="7" max="365" value="${gov.retention_days}" style="width:100%; margin-top:.25rem; padding:.55rem;">
              </label>
            </div>
            <button type="submit" class="btn-primary" style="margin-top:.35rem;">Save AI Governance Policy</button>
          </form>
        </section>

        <section class="card">
          <p class="eyebrow">PILOT ROLLOUT COST SIMULATOR (SECTION 15)</p>
          <h3 style="margin:.25rem 0 .6rem;">Concurrency & Monthly Budget Model</h3>
          <p class="section-description" style="margin-bottom:.85rem;">Compare cohort sizes (10, 50, 100, 500 students) before enabling paid live streaming avatar APIs.</p>
          <div style="display:flex; gap:.45rem; flex-wrap:wrap; margin-bottom:1rem;">
            ${[10, 50, 100, 500].map(n => `
              <button type="button" class="tab ${simN === n ? 'active' : ''}" onclick="NigerianAISchool.setAdminCostCohort(${n})">${n} Students</button>
            `).join('')}
          </div>
          <div style="display:grid; gap:.65rem;">
            <div style="padding:.85rem 1rem; border-radius:12px; background:var(--bg); border:1px solid var(--border); display:flex; justify-content:space-between;">
              <span><strong>Testing Base Sandbox</strong> (Current Setup)</span>
              <strong style="color:var(--success);">$0.00 / mo</strong>
            </div>
            <div style="padding:.85rem 1rem; border-radius:12px; background:var(--bg); border:1px solid var(--border); display:flex; justify-content:space-between;">
              <span><strong>Phase 2–4:</strong> LLM + Browser/Chained Voice (${simN} students)</span>
              <strong style="color:var(--primary);">~$${textVoiceMonthlyUsd} / mo</strong>
            </div>
            <div style="padding:.85rem 1rem; border-radius:12px; background:var(--bg); border:1px solid var(--border); display:flex; justify-content:space-between;">
              <span><strong>Phase 6+:</strong> Full Live Streaming Avatar (${simN} students)</span>
              <strong style="color:var(--danger);">~$${liveAvatarMonthlyUsd} / mo</strong>
            </div>
          </div>
          <small style="display:block; margin-top:.8rem; color:var(--muted);">Recorded Testing Base activity: <strong>${sessions.length}</strong> completed lessons · <strong>${escalations.length}</strong> supervision logs.</small>
        </section>
      </div>
    `;
  },

  adminToggleTutor(tutorId) {
    const map = this._readJson(this.STORAGE_KEYS.tutors, {});
    const current = this.getDefaultTutors().find(t => t.id === tutorId);
    map[tutorId] = { is_active: !(current ? current.is_active : true) };
    this._writeJson(this.STORAGE_KEYS.tutors, map);
    this.renderAdminGovernanceHub();
  },

  setAdminCostCohort(n) {
    this.state.costStudentsSim = n;
    this.renderAdminGovernanceHub();
  },

  saveAdminGovernance(event) {
    if (event) event.preventDefault();
    const updated = {
      ...this.getGovernanceSettings(),
      operating_mode: document.getElementById('aiGovMode')?.value || 'testing_sandbox',
      daily_minutes_per_student: Number(document.getElementById('aiGovDailyMin')?.value || 60),
      max_concurrent_sessions: Number(document.getElementById('aiGovMaxConc')?.value || 100),
      session_timeout_minutes: Number(document.getElementById('aiGovTimeout')?.value || 30),
      retention_days: Number(document.getElementById('aiGovRetention')?.value || 90)
    };
    this._writeJson(this.STORAGE_KEYS.governance, updated);

    if (typeof schoolModel !== 'undefined' && !schoolModel.isFrontendDemo()) {
      schoolModel.safeFetch('api/ai/index.php?action=admin_governance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updated)
      }).catch(() => {});
    }
    alert('✓ AI School Governance & NDPA Retention settings saved for Testing Base!');
    this.renderAdminGovernanceHub();
  }
};

window.NigerianAISchool = NigerianAISchool;
