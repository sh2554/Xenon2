const CS = "https://www.csnewbs.com";

export const THEORY_COMPONENTS = [
  {
    id: "component-1",
    paper: "Paper 1",
    title: "Computer Systems",
    tagline:
      "How hardware, networks and software work together — from the CPU to the laws that shape technology.",
    accent: "#38bdf8",
    topics: [
      {
        id: "c1-t1",
        number: "1",
        title: "Systems Architecture",
        icon: "cpu",
        summary:
          "Inside the processor: the CPU, the fetch–decode–execute cycle and what makes a computer fast.",
        subtopics: [
          { id: "c1-t1-s1", code: "1.1a", title: "The CPU", url: `${CS}/gcse-ocr-1-1a-cpu` },
          {
            id: "c1-t1-s2",
            code: "1.1b",
            title: "The Fetch–Execute Cycle",
            url: `${CS}/gcse-ocr-1-1b-fetchexecute`,
          },
          { id: "c1-t1-s3", code: "1.2", title: "CPU Performance", url: `${CS}/gcse-ocr-1-2-cpuperformance` },
          {
            id: "c1-t1-s4",
            code: "1.3",
            title: "Embedded Systems",
            url: `${CS}/gcse-ocr-1-3-embeddedsystems`,
          },
        ],
      },
      {
        id: "c1-t2",
        number: "2",
        title: "Memory & Storage",
        icon: "memory",
        summary:
          "RAM, ROM and secondary storage, plus how numbers, text, images and sound are stored in binary.",
        subtopics: [
          {
            id: "c1-t2-s1",
            code: "2.1",
            title: "Primary Storage (Memory)",
            url: `${CS}/gcse-ocr-2-1-primarystorage`,
          },
          {
            id: "c1-t2-s2",
            code: "2.2",
            title: "Secondary Storage",
            url: `${CS}/gcse-ocr-2-2-secondarystorage`,
          },
          { id: "c1-t2-s3", code: "2.3", title: "Units", url: `${CS}/gcse-ocr-2-3-dataunits` },
          { id: "c1-t2-s4", code: "2.4a", title: "Number Systems", url: `${CS}/gcse-ocr-2-4a-numbersystems` },
          {
            id: "c1-t2-s5",
            code: "2.4b",
            title: "Binary Addition & Shifts",
            url: `${CS}/gcse-ocr-2-4b-binaryadditionshifts`,
          },
          {
            id: "c1-t2-s6",
            code: "2.4c",
            title: "Character Storage",
            url: `${CS}/gcse-ocr-2-4c-characterstorage`,
          },
          { id: "c1-t2-s7", code: "2.4d", title: "Image Storage", url: `${CS}/gcse-ocr-2-4d-imagestorage` },
          { id: "c1-t2-s8", code: "2.4e", title: "Sound Storage", url: `${CS}/gcse-ocr-2-4e-soundstorage` },
          { id: "c1-t2-s9", code: "2.5", title: "Compression", url: `${CS}/gcse-ocr-2-5-compression` },
        ],
      },
      {
        id: "c1-t3",
        number: "3",
        title: "Networks",
        icon: "network",
        summary:
          "How devices connect, the hardware that moves data and the protocols that keep it reliable.",
        subtopics: [
          {
            id: "c1-t3-s1",
            code: "3.1a",
            title: "Network Types & Performance",
            url: `${CS}/gcse-ocr-3-1a-networkperformance`,
          },
          {
            id: "c1-t3-s2",
            code: "3.1b",
            title: "Network Hardware & Internet",
            url: `${CS}/gcse-ocr-3-1b-hardwareinternet`,
          },
          {
            id: "c1-t3-s3",
            code: "3.2a",
            title: "Wired & Wireless Networks",
            url: `${CS}/gcse-ocr-3-2a-wiredwireless`,
          },
          {
            id: "c1-t3-s4",
            code: "3.2b",
            title: "Protocols & Layers",
            url: `${CS}/gcse-ocr-3-2b-protocolslayers`,
          },
        ],
      },
      {
        id: "c1-t4",
        number: "4",
        title: "Network Security",
        icon: "shield",
        summary:
          "The main threats to a network and the tools and habits that defend against them.",
        subtopics: [
          { id: "c1-t4-s1", code: "4.1", title: "Network Threats", url: `${CS}/gcse-ocr-4-1-securitythreats` },
          {
            id: "c1-t4-s2",
            code: "4.2",
            title: "Preventing Vulnerabilities",
            url: `${CS}/gcse-ocr-4-2-preventingvulnerabilities`,
          },
        ],
      },
      {
        id: "c1-t5",
        number: "5",
        title: "Systems Software",
        icon: "gear",
        summary: "What an operating system does and the utility tools that keep a computer healthy.",
        subtopics: [
          {
            id: "c1-t5-s1",
            code: "5.1",
            title: "Operating Systems",
            url: `${CS}/gcse-ocr-5-1-operatingsystems`,
          },
          { id: "c1-t5-s2", code: "5.2", title: "Utility Software", url: `${CS}/gcse-ocr-5-2-utilitysoftware` },
        ],
      },
      {
        id: "c1-t6",
        number: "6",
        title: "Impacts",
        icon: "globe",
        summary:
          "The ethical, legal and environmental effects of technology, and the laws that govern its use.",
        subtopics: [
          {
            id: "c1-t6-s1",
            code: "6.1a",
            title: "Impacts of Technology",
            url: `${CS}/gcse-ocr-6-1a-impactsoftechnology`,
          },
          { id: "c1-t6-s2", code: "6.1b", title: "Legislation", url: `${CS}/gcse-ocr-6-1b-legislation` },
        ],
      },
    ],
  },
  {
    id: "component-2",
    paper: "Paper 2",
    title: "Computational Thinking, Algorithms and Programming",
    tagline:
      "Think like a computer scientist — design algorithms, write code and prove it works.",
    accent: "#a78bfa",
    topics: [
      {
        id: "c2-t1",
        number: "1",
        title: "Algorithms",
        icon: "algorithm",
        summary:
          "Think like a computer scientist: break problems down and design step-by-step solutions.",
        subtopics: [
          {
            id: "c2-t1-s1",
            code: "1.1",
            title: "Computational Thinking",
            url: `${CS}/gcse-ocr-1-1-computationalthinking`,
          },
          {
            id: "c2-t1-s2",
            code: "1.2",
            title: "Designing Algorithms",
            url: `${CS}/gcse-ocr-1-2-designingalgorithms`,
          },
          {
            id: "c2-t1-s3",
            code: "1.3",
            title: "Searching & Sorting Algorithms",
            url: `${CS}/gcse-ocr-1-3-searchingsorting`,
          },
        ],
      },
      {
        id: "c2-t2",
        number: "2",
        title: "Programming Fundamentals",
        icon: "code",
        summary:
          "The building blocks of code: variables, data types, selection, iteration and reusable subprograms.",
        subtopics: [
          {
            id: "c2-t2-s1",
            code: "2.1",
            title: "Programming Fundamentals",
            url: `${CS}/gcse-ocr-2-1-programmingfundamentals`,
          },
          { id: "c2-t2-s2", code: "2.2", title: "Data Types", url: `${CS}/gcse-ocr-2-2-datatypes` },
          {
            id: "c2-t2-s3",
            code: "2.3",
            title: "Additional Programming Techniques",
            url: `${CS}/gcse-ocr-2-3-additionaltechniques`,
          },
        ],
      },
      {
        id: "c2-t3",
        number: "3",
        title: "Producing Robust Programs",
        icon: "test",
        summary:
          "Write programs that handle bad input gracefully and prove they work with structured testing.",
        subtopics: [
          {
            id: "c2-t3-s1",
            code: "3.1",
            title: "Defensive Design",
            url: `${CS}/gcse-ocr-3-1-defensivedesign`,
          },
          { id: "c2-t3-s2", code: "3.2", title: "Testing", url: `${CS}/gcse-ocr-3-2-testing` },
        ],
      },
      {
        id: "c2-t4",
        number: "4",
        title: "Boolean Logic",
        icon: "logic",
        summary: "Combine logic gates, truth tables and circuits to model digital decisions.",
        subtopics: [
          { id: "c2-t4-s1", code: "4.1", title: "Boolean Logic", url: `${CS}/gcse-ocr-4-1-booleanlogic` },
        ],
      },
      {
        id: "c2-t5",
        number: "5",
        title: "Languages & IDEs",
        icon: "language",
        summary:
          "Compare high and low-level languages and the tools programmers use to build and debug code.",
        subtopics: [
          {
            id: "c2-t5-s1",
            code: "5.1",
            title: "Languages & Translators",
            url: `${CS}/gcse-ocr-5-1-languages`,
          },
          { id: "c2-t5-s2", code: "5.2", title: "Integrated Development Environment", url: `${CS}/gcse-ocr-5-2-ide` },
        ],
      },
    ],
  },
];

export const ALL_SUBTOPIC_IDS = THEORY_COMPONENTS.flatMap((component) =>
  component.topics.flatMap((topic) => topic.subtopics.map((subtopic) => subtopic.id)),
);

export const TOTAL_TOPICS = THEORY_COMPONENTS.reduce(
  (sum, component) => sum + component.topics.length,
  0,
);
