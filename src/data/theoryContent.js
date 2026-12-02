// Revision content for the OCR GCSE Computer Science (J277) theory hub.
// Structure and lesson links follow the CSNewbs OCR GCSE course.

export const THEORY_CONTENT = {
  "c1-t1": {
    overview:
      "The processor executes every instruction a computer runs. Understanding its components, the fetch–decode–execute cycle and the factors that affect speed is core Paper 1 material.",
    sections: [
      {
        heading: "Inside the processor",
        points: [
          "The ALU (arithmetic logic unit) carries out calculations and logical comparisons.",
          "The control unit decodes instructions and sends control signals that coordinate the CPU.",
          "Registers are very small, very fast storage locations inside the CPU.",
          "The program counter (PC) holds the address of the next instruction; the MAR holds the address being accessed; the MDR holds the data or instruction fetched; the accumulator stores ALU results.",
          "Von Neumann architecture keeps instructions and data in the same main memory, fetched over the same buses.",
        ],
      },
      {
        heading: "The fetch–decode–execute cycle",
        points: [
          "Fetch: the address in the PC is copied to the MAR and the instruction is loaded from RAM into the MDR. The PC is then incremented.",
          "Decode: the control unit interprets the instruction and works out what needs to happen.",
          "Execute: the instruction is carried out — for example, an ALU calculation or a memory read/write.",
        ],
      },
      {
        heading: "CPU performance",
        points: [
          "Clock speed is the number of cycles per second (Hz). A higher clock speed means more cycles, so more instructions can be processed each second.",
          "Multiple cores are independent processing units that can work in parallel, improving performance when software supports it.",
          "Cache is fast memory close to the CPU that stores frequently used instructions and data, reducing slower accesses to RAM.",
        ],
      },
      {
        heading: "Embedded systems",
        points: [
          "An embedded system is a computer built into another device to perform one dedicated function.",
          "Examples include washing machines, car engine controllers, smart watches and traffic lights.",
          "They usually have limited processing power, memory and power consumption because they only need to do one job.",
        ],
      },
    ],
    examTip:
      "Always link the factor to performance: 'a higher clock speed means more fetch–decode–execute cycles per second, so more instructions are processed'.",
    flashcards: [
      {
        q: "What does the ALU do?",
        a: "Carries out arithmetic calculations and logical comparisons.",
      },
      {
        q: "What is the role of the control unit?",
        a: "Decodes instructions and coordinates the CPU by sending control signals.",
      },
      {
        q: "Describe the fetch stage of the cycle.",
        a: "The address in the PC is copied to the MAR; the instruction is loaded into the MDR; the PC is incremented to point to the next instruction.",
      },
      {
        q: "Name three factors that affect CPU performance.",
        a: "Clock speed, number of cores and cache size.",
      },
      {
        q: "What is an embedded system?",
        a: "A computer built into a larger device to perform one dedicated function.",
      },
    ],
    questions: [
      {
        q: "Which component carries out arithmetic and logical operations?",
        options: ["ALU", "Control unit", "MAR", "Program counter"],
        answer: 0,
        explanation: "The arithmetic logic unit (ALU) performs calculations and logical comparisons.",
      },
      {
        q: "What does the program counter (PC) hold?",
        options: [
          "The address of the next instruction",
          "The instruction currently being executed",
          "The result of the last calculation",
          "The address of the stack",
        ],
        answer: 0,
        explanation: "The PC stores the address of the next instruction to be fetched.",
      },
      {
        q: "Which change is most likely to improve CPU performance?",
        options: [
          "Increasing the clock speed",
          "Increasing the hard drive capacity",
          "Increasing the screen resolution",
          "Adding a larger power supply",
        ],
        answer: 0,
        explanation:
          "A higher clock speed means more fetch–decode–execute cycles per second, so more instructions can be processed.",
      },
      {
        q: "Which statement best describes an embedded system?",
        options: [
          "A computer dedicated to one function inside a larger device",
          "A general-purpose PC used for programming",
          "A server that hosts websites",
          "A CPU with more than one core",
        ],
        answer: 0,
        explanation:
          "Embedded systems are built into other devices to carry out a dedicated function, often with limited resources.",
      },
      {
        q: "During which stage is an instruction interpreted?",
        options: ["Decode", "Fetch", "Execute", "Store"],
        answer: 0,
        explanation: "The control unit decodes the instruction to work out what operation is required.",
      },
    ],
  },

  "c1-t2": {
    overview:
      "Computers store everything as binary. This topic covers primary and secondary storage, units, number systems, how different data types are represented, and how compression reduces file size.",
    sections: [
      {
        heading: "Primary and secondary storage",
        points: [
          "RAM is volatile: it stores the programs and data currently in use and loses its contents when power is removed.",
          "ROM is non-volatile: it keeps its contents and typically stores the boot instructions (BIOS).",
          "Virtual memory is an area of secondary storage used when RAM is full; pages are swapped between RAM and disk.",
          "Secondary storage is needed because RAM is volatile and limited, and it keeps programs and files permanently.",
        ],
      },
      {
        heading: "Storage technologies",
        points: [
          "Magnetic storage (HDD) is cheap with a high capacity but has moving parts and is slower.",
          "Solid-state storage (SSD) has no moving parts, is fast, durable and quiet, but costs more per GB.",
          "Optical storage (CD/DVD/Blu-ray) is cheap and portable but has lower capacity and slower access.",
          "When choosing storage, compare capacity, speed, durability, portability, reliability and cost.",
        ],
      },
      {
        heading: "Units and number systems",
        points: [
          "1 byte = 8 bits; 1 KiB = 1024 bytes; 1 MiB = 1024 KiB; 1 GiB = 1024 MiB; 1 TiB = 1024 GiB.",
          "Hexadecimal is base 16 and uses 0–9 and A–F. One hex digit represents 4 bits, so it is a compact way to write binary.",
          "In binary addition, 1 + 1 = 10 (write 0, carry 1). Overflow occurs when the result needs more bits than are available.",
          "A left shift multiplies a binary number by 2 per place; a right shift divides by 2 per place.",
        ],
      },
      {
        heading: "Representing data",
        points: [
          "ASCII uses 7 bits (128 characters); extended ASCII uses 8 bits (256). Unicode supports far more characters and languages.",
          "A bitmap image is made of pixels. File size = width × height × colour depth (in bits).",
          "Higher resolution and colour depth improve quality but increase file size.",
          "Digital sound is sampled. File size = sample rate × bit depth × duration × number of channels.",
          "Lossy compression permanently removes data (e.g. MP3, JPEG); lossless compression keeps all data and can be reversed (e.g. PNG, FLAC).",
        ],
      },
    ],
    examTip:
      "For calculations, keep track of bits, bytes and seconds. Show the conversion (÷8 for bytes, ÷1024 for KiB) so method marks are clear.",
    flashcards: [
      {
        q: "What is the difference between RAM and ROM?",
        a: "RAM is volatile and stores the programs and data currently in use. ROM is non-volatile and stores permanent instructions such as the boot process.",
      },
      {
        q: "Why is secondary storage needed?",
        a: "RAM is volatile and limited, so secondary storage keeps programs and data permanently when the power is off.",
      },
      {
        q: "How many bits does one hexadecimal digit represent?",
        a: "4 bits (a nibble). Hex is a compact way to write binary.",
      },
      {
        q: "What does a left shift by one place do to a binary integer?",
        a: "Multiplies it by 2. A right shift by one place divides it by 2.",
      },
      {
        q: "State the formula for the size of a bitmap image.",
        a: "Width × height × colour depth (in bits), before compression.",
      },
      {
        q: "What is the difference between lossy and lossless compression?",
        a: "Lossy permanently removes some data for a smaller file; lossless reduces size while keeping all original data so it can be restored exactly.",
      },
    ],
    questions: [
      {
        q: "Which statement about RAM is correct?",
        options: [
          "It is volatile and stores currently running programs and data",
          "It is non-volatile and stores the BIOS",
          "It is read-only and permanent",
          "It only stores files when the computer is switched off",
        ],
        answer: 0,
        explanation: "RAM is volatile, so its contents are lost when power is removed.",
      },
      {
        q: "How many bits are in one byte?",
        options: ["8", "4", "16", "1024"],
        answer: 0,
        explanation: "One byte is 8 bits.",
      },
      {
        q: "In a 4-bit register, what happens when 1111 + 0001 is calculated?",
        options: [
          "The result overflows because it needs 5 bits",
          "The result is 1110",
          "The result is 0000 with no error",
          "The result is 1010",
        ],
        answer: 0,
        explanation: "1111 + 0001 = 10000, which needs 5 bits, so overflow occurs in a 4-bit register.",
      },
      {
        q: "An image is 100 × 100 pixels with a colour depth of 8 bits. What is its size in bits before compression?",
        options: ["80,000", "10,000", "800,000", "8,000"],
        answer: 0,
        explanation: "100 × 100 × 8 = 80,000 bits.",
      },
      {
        q: "Which compression method permanently removes data?",
        options: ["Lossy", "Lossless", "Run-length encoding", "Zipping a text file"],
        answer: 0,
        explanation: "Lossy compression permanently removes some data to reduce file size.",
      },
    ],
  },

  "c1-t3": {
    overview:
      "Networks let devices share data and resources. You need to know network types, the hardware that moves data, how the internet works and the protocols that keep communication reliable.",
    sections: [
      {
        heading: "Network types",
        points: [
          "A LAN covers a small geographical area such as a home, school or office; a WAN covers a large area and connects LANs.",
          "A WLAN is a wireless LAN. The internet is the largest WAN.",
          "Client-server networks use a central server for files, authentication and security; peer-to-peer networks connect devices directly without a central server.",
        ],
      },
      {
        heading: "Network hardware",
        points: [
          "A NIC (network interface card) connects a device to a network.",
          "A switch connects devices within a LAN and forwards data to the correct device using MAC addresses.",
          "A router connects different networks and routes packets using IP addresses.",
          "A wireless access point (WAP) allows wireless devices to join a wired network.",
          "Transmission media include copper cable, fibre optic (fast, long-distance, immune to electromagnetic interference) and wireless.",
        ],
      },
      {
        heading: "The internet",
        points: [
          "The internet is the global network infrastructure; the World Wide Web is the collection of pages and services accessed over it.",
          "DNS translates human-friendly domain names into IP addresses.",
          "An IP address identifies a device on a network; a MAC address is a hardware address used within a LAN.",
          "Websites are stored on web servers; hosting companies provide server space and connectivity.",
          "Cloud computing stores data and runs services on remote servers accessed over the internet.",
        ],
      },
      {
        heading: "Protocols and layers",
        points: [
          "HTTP/HTTPS transfer web pages; HTTPS adds encryption.",
          "FTP transfers files; SMTP sends email; IMAP and POP retrieve email.",
          "TCP provides reliable, ordered delivery and retransmits lost packets; UDP is faster but does not guarantee delivery.",
          "IP handles addressing and routing of packets.",
          "Layering splits communication into independent layers, making protocols easier to develop, replace and standardise.",
        ],
      },
    ],
    examTip:
      "Learn each protocol's job in one line. Exam questions often ask you to match a task (e.g. sending email) to the correct protocol.",
    flashcards: [
      {
        q: "What is the difference between a LAN and a WAN?",
        a: "A LAN covers a small area such as one building or site; a WAN covers a large geographical area and connects multiple LANs.",
      },
      {
        q: "What does a router do?",
        a: "Connects different networks and routes packets between them using IP addresses.",
      },
      {
        q: "What does DNS do?",
        a: "Translates domain names into IP addresses so devices can locate each other.",
      },
      {
        q: "What is the difference between TCP and UDP?",
        a: "TCP is reliable and ordered, retransmitting lost packets; UDP is faster but does not guarantee delivery or order.",
      },
      {
        q: "What is a protocol?",
        a: "A set of rules that governs how devices communicate over a network.",
      },
      {
        q: "What is the difference between client-server and peer-to-peer?",
        a: "Client-server uses a central server to manage resources and security; peer-to-peer connects devices directly without a central server.",
      },
    ],
    questions: [
      {
        q: "Which device connects networks and routes packets using IP addresses?",
        options: ["Router", "Switch", "Hub", "NIC"],
        answer: 0,
        explanation: "Routers route packets between networks using IP addresses.",
      },
      {
        q: "What is the purpose of DNS?",
        options: [
          "To translate domain names into IP addresses",
          "To encrypt web traffic",
          "To assign MAC addresses",
          "To store website files",
        ],
        answer: 0,
        explanation: "DNS resolves human-readable domain names to IP addresses.",
      },
      {
        q: "Which protocol is used to send email?",
        options: ["SMTP", "IMAP", "HTTP", "FTP"],
        answer: 0,
        explanation: "SMTP (Simple Mail Transfer Protocol) sends email; IMAP and POP retrieve it.",
      },
      {
        q: "Which of these affects network performance?",
        options: ["Number of users", "Colour depth", "Clock speed", "Cache size"],
        answer: 0,
        explanation:
          "More users sharing bandwidth can slow a network. Bandwidth, hardware quality and signal strength also affect performance.",
      },
      {
        q: "Which of these is a WAN?",
        options: ["The internet", "A home Wi-Fi network", "A school LAN", "A Bluetooth connection"],
        answer: 0,
        explanation: "The internet is the largest wide area network (WAN).",
      },
    ],
  },

  "c1-t4": {
    overview:
      "Connected systems face a range of threats. Learn the main types of attack, how they work and the specific defences that reduce the risk.",
    sections: [
      {
        heading: "Malware",
        points: [
          "A virus attaches itself to a file or program and spreads when the user runs it.",
          "A worm self-replicates and spreads across networks without needing a host file.",
          "A trojan disguises itself as legitimate software to trick users into installing it.",
          "Ransomware encrypts files and demands payment to restore access.",
          "Spyware secretly collects data such as keystrokes, browsing habits or credentials.",
        ],
      },
      {
        heading: "Social engineering and phishing",
        points: [
          "Phishing uses fake emails, texts or websites to trick users into revealing information or clicking malicious links.",
          "Pharming redirects users to fake websites, often by poisoning DNS records.",
          "Social engineering manipulates people into giving away information or access.",
        ],
      },
      {
        heading: "Attacks on systems",
        points: [
          "Brute force attacks repeatedly try passwords until one works; strong passwords, account lockouts and 2FA reduce the risk.",
          "A DoS attack floods a server with requests so legitimate users cannot access it; a DDoS uses many compromised devices.",
          "SQL injection inserts malicious SQL through insecure input fields; validation and parameterised queries prevent it.",
          "A man-in-the-middle attack intercepts communication between two parties; encryption such as HTTPS protects against it.",
        ],
      },
      {
        heading: "Defences",
        points: [
          "A firewall filters incoming and outgoing traffic using rules.",
          "Anti-malware software scans for and removes malicious software.",
          "Encryption makes data unreadable without the correct key.",
          "Authentication (passwords, 2FA, biometrics) and access levels confirm identity and limit what users can do.",
          "Regular updates patch vulnerabilities; backups allow recovery after an attack; user education reduces social engineering.",
        ],
      },
    ],
    examTip:
      "Link each defence to the specific threat it prevents. 'Use a firewall' alone is weak; explain that it filters traffic using rules.",
    flashcards: [
      {
        q: "Name four types of malware and what they do.",
        a: "Virus – attaches to files and spreads when run; worm – self-replicates across networks; trojan – disguises itself as legitimate software; ransomware – encrypts files and demands payment.",
      },
      {
        q: "What is phishing?",
        a: "Fake messages or websites that trick users into revealing information or clicking malicious links.",
      },
      {
        q: "What does a firewall do?",
        a: "Filters incoming and outgoing network traffic using a set of rules.",
      },
      {
        q: "How does encryption protect data?",
        a: "It scrambles data so it cannot be read without the correct decryption key.",
      },
      {
        q: "What is a DoS attack?",
        a: "Flooding a server with requests so legitimate users cannot access it.",
      },
      {
        q: "Give two ways to reduce brute-force attacks.",
        a: "Use strong passwords and account lockouts, and enable two-factor authentication.",
      },
    ],
    questions: [
      {
        q: "Which type of malware self-replicates across networks without needing a host file?",
        options: ["Worm", "Virus", "Trojan", "Spyware"],
        answer: 0,
        explanation: "A worm can spread across networks on its own, without attaching to a host file.",
      },
      {
        q: "What is phishing?",
        options: [
          "Fake messages tricking users into revealing information",
          "Encrypting files for ransom",
          "Flooding a server with traffic",
          "Intercepting network traffic",
        ],
        answer: 0,
        explanation: "Phishing manipulates users into revealing credentials or clicking malicious links.",
      },
      {
        q: "Which defence filters network traffic using rules?",
        options: ["Firewall", "Defragmentation", "Compression", "Backup"],
        answer: 0,
        explanation: "A firewall allows or blocks traffic according to configured rules.",
      },
      {
        q: "What is the main purpose of encryption?",
        options: [
          "To make data unreadable without the key",
          "To reduce file size",
          "To increase bandwidth",
          "To remove malware",
        ],
        answer: 0,
        explanation: "Encryption scrambles data so only someone with the key can read it.",
      },
      {
        q: "Which attack floods a server so legitimate users cannot access it?",
        options: ["Denial of Service (DoS)", "Phishing", "SQL injection", "Brute force"],
        answer: 0,
        explanation: "A DoS attack overwhelms a server with traffic, preventing normal access.",
      },
    ],
  },

  "c1-t5": {
    overview:
      "Systems software runs and maintains the computer. You need to know what an operating system manages and how utility programs keep a system healthy and secure.",
    sections: [
      {
        heading: "Operating system functions",
        points: [
          "Provides a user interface (GUI or command line).",
          "Manages memory, allocating space to processes and handling virtual memory.",
          "Manages multitasking by sharing CPU time between processes.",
          "Manages peripherals using device drivers.",
          "Manages user accounts, permissions and security.",
          "Manages files and folders (naming, saving, moving, deleting).",
        ],
      },
      {
        heading: "Utility software",
        points: [
          "Backup software copies data so it can be restored after loss or corruption; backups can be full or incremental.",
          "Compression reduces file size to save storage or speed up transfer.",
          "Defragmentation rearranges files on a magnetic HDD into contiguous blocks, improving read speed (not needed on SSDs).",
          "Disk cleanup removes temporary and unnecessary files.",
          "Antivirus/anti-malware detects and removes malicious software; encryption protects data; firewalls filter network traffic.",
        ],
      },
    ],
    examTip:
      "Utility software maintains the computer; application software helps the user complete a task. Read the question carefully to see which is being asked for.",
    flashcards: [
      {
        q: "Name five functions of an operating system.",
        a: "User interface, memory management, multitasking/CPU scheduling, peripheral management via drivers, user account management and file management.",
      },
      {
        q: "What is memory management?",
        a: "Allocating memory to processes, managing virtual memory and preventing processes from interfering with each other.",
      },
      {
        q: "What does a device driver do?",
        a: "Allows the operating system to communicate with and control a piece of hardware.",
      },
      {
        q: "What is defragmentation and which storage does it help?",
        a: "Rearranging files into contiguous blocks to improve read speed. It helps magnetic hard drives, not SSDs.",
      },
      {
        q: "What is the difference between a full and an incremental backup?",
        a: "A full backup copies all data; an incremental backup copies only what has changed since the last backup.",
      },
      {
        q: "What is the difference between utility and application software?",
        a: "Utilities maintain the computer and keep it running efficiently; applications help the user complete tasks.",
      },
    ],
    questions: [
      {
        q: "Which of these is NOT a function of an operating system?",
        options: [
          "Compressing files",
          "Managing memory",
          "Providing a user interface",
          "Managing peripherals",
        ],
        answer: 0,
        explanation: "Compression is performed by utility software, not by the operating system itself.",
      },
      {
        q: "What is the role of a device driver?",
        options: [
          "To allow the OS to communicate with hardware",
          "To translate high-level code",
          "To encrypt files",
          "To defragment the disk",
        ],
        answer: 0,
        explanation: "Drivers translate OS commands into signals that a specific device understands.",
      },
      {
        q: "Defragmentation is most useful for which storage device?",
        options: ["Magnetic hard drive", "SSD", "RAM", "ROM"],
        answer: 0,
        explanation: "Defragmentation improves magnetic HDD performance by making files contiguous; SSDs do not need it.",
      },
      {
        q: "Which utility reduces file size for storage or transfer?",
        options: ["Compression", "Defragmentation", "Disk cleanup", "Firewall"],
        answer: 0,
        explanation: "Compression reduces file size, saving storage space and speeding up transfer.",
      },
      {
        q: "What does multitasking mean?",
        options: [
          "Sharing CPU time between processes",
          "Running only one program at a time",
          "Increasing the amount of RAM",
          "Backing up files automatically",
        ],
        answer: 0,
        explanation: "The OS rapidly switches the CPU between processes to give the impression they run simultaneously.",
      },
    ],
  },

  "c1-t6": {
    overview:
      "Technology affects people, society and the environment. This topic covers ethical and environmental issues plus the laws that govern how computers and data can be used.",
    sections: [
      {
        heading: "Ethical impacts",
        points: [
          "Privacy: organisations collect large amounts of personal data, which can be misused or breached.",
          "Bias: algorithms can produce unfair outcomes if their training data or rules are biased.",
          "Digital divide: unequal access to devices, internet and digital skills can disadvantage groups.",
          "Employment: automation can replace some jobs while creating new ones.",
          "Misinformation: social media can spread false information quickly.",
        ],
      },
      {
        heading: "Environmental impacts",
        points: [
          "Data centres and devices consume large amounts of electricity.",
          "Manufacturing devices uses rare materials and energy.",
          "E-waste pollutes land and water when devices are discarded.",
          "Recycling, energy-efficient hardware and extending device life reduce the impact.",
        ],
      },
      {
        heading: "Legislation",
        points: [
          "Data Protection Act 2018 / UK GDPR: personal data must be processed lawfully, fairly and transparently, kept accurate and secure, and only for as long as needed. Individuals have rights to access and correct their data.",
          "Computer Misuse Act 1990: illegal to access a computer without authorisation, access with intent to commit further offences, or modify data without authorisation.",
          "Copyright, Designs and Patents Act 1988: protects creative works and software from unauthorised copying or use.",
          "Freedom of Information Act 2000: gives the public a right to request information held by public authorities.",
        ],
      },
      {
        heading: "Evaluating impacts",
        points: [
          "Identify stakeholders (users, companies, employees, government, environment) and consider benefits and drawbacks for each.",
          "A justified conclusion should weigh the benefits against the drawbacks rather than just listing both.",
        ],
      },
    ],
    examTip:
      "For 'discuss' questions, use both sides and finish with a clear judgement. Name the law only if it is relevant to the scenario.",
    flashcards: [
      {
        q: "What does the Data Protection Act 2018 cover?",
        a: "The lawful, fair and secure handling of personal data, plus individuals' rights to access and correct their data.",
      },
      {
        q: "What does the Computer Misuse Act 1990 make illegal?",
        a: "Unauthorised access to computer systems, unauthorised access with intent to commit further offences, and unauthorised modification of data.",
      },
      {
        q: "What does the Copyright, Designs and Patents Act protect?",
        a: "Creative works and software from being copied or used without permission.",
      },
      {
        q: "Give two environmental impacts of technology.",
        a: "High energy use by data centres and devices, and e-waste from discarded hardware.",
      },
      {
        q: "What is the digital divide?",
        a: "The gap between people with reliable access to technology, internet and digital skills and those without.",
      },
      {
        q: "What is a stakeholder?",
        a: "Anyone affected by a technology or decision, such as users, employees, companies, government or the environment.",
      },
    ],
    questions: [
      {
        q: "Which law makes unauthorised access to computer systems illegal?",
        options: [
          "Computer Misuse Act 1990",
          "Data Protection Act 2018",
          "Copyright, Designs and Patents Act 1988",
          "Freedom of Information Act 2000",
        ],
        answer: 0,
        explanation: "The Computer Misuse Act 1990 covers unauthorised access and modification of computer systems.",
      },
      {
        q: "The Data Protection Act 2018 requires personal data to be…",
        options: [
          "Accurate and securely stored",
          "Publicly available",
          "Stored forever",
          "Shared with all companies",
        ],
        answer: 0,
        explanation: "Personal data must be accurate, secure, lawfully processed and kept only as long as necessary.",
      },
      {
        q: "Which is an environmental impact of technology?",
        options: [
          "E-waste from discarded devices",
          "Increased RAM capacity",
          "Faster clock speeds",
          "More network protocols",
        ],
        answer: 0,
        explanation: "Discarded electronics create e-waste, which can pollute land and water.",
      },
      {
        q: "Copyright law protects…",
        options: [
          "Creative works and software from unauthorised copying",
          "Personal data",
          "Network hardware",
          "Government information",
        ],
        answer: 0,
        explanation: "The Copyright, Designs and Patents Act protects creative works and software.",
      },
      {
        q: "The digital divide refers to…",
        options: [
          "Unequal access to technology and the internet",
          "The difference between RAM and ROM",
          "A split in a network cable",
          "A type of malware",
        ],
        answer: 0,
        explanation: "The digital divide is the gap between those with and without reliable access to technology and digital skills.",
      },
    ],
  },

  "c2-t1": {
    overview:
      "Computational thinking turns a problem into a solution a computer can follow. Learn how to design algorithms and how common searching and sorting algorithms work.",
    sections: [
      {
        heading: "Computational thinking",
        points: [
          "Decomposition breaks a complex problem into smaller, manageable parts.",
          "Abstraction removes unnecessary detail so you can focus on what matters.",
          "Algorithmic thinking means designing a sequence of steps that solves the problem.",
        ],
      },
      {
        heading: "Representing algorithms",
        points: [
          "Pseudocode is structured, readable code-like text that is not tied to one language.",
          "A flowchart uses standard symbols: oval for start/end, parallelogram for input/output, rectangle for process, diamond for decision.",
          "Both representations should be clear, ordered and unambiguous.",
        ],
      },
      {
        heading: "Searching algorithms",
        points: [
          "Linear search checks each item in turn until the target is found or the list ends. It works on unsorted data but is slow for large lists (O(n)).",
          "Binary search repeatedly halves a sorted list. It is much faster on large datasets (O(log n)) but requires the data to be sorted.",
        ],
      },
      {
        heading: "Sorting algorithms",
        points: [
          "Bubble sort compares adjacent items and swaps them if they are in the wrong order, repeating passes until no swaps are needed. It is simple but slow on large lists.",
          "Merge sort repeatedly splits the list into halves, sorts each half, then merges them. It is efficient and consistent but uses extra memory.",
          "Insertion sort builds a sorted section one item at a time; it is efficient for small or nearly sorted lists.",
        ],
      },
    ],
    examTip:
      "When describing binary search, mention that the list must be sorted first. When comparing sorts, comment on speed, memory and best/worst cases.",
    flashcards: [
      {
        q: "Define decomposition.",
        a: "Breaking a complex problem into smaller, more manageable sub-problems.",
      },
      {
        q: "Define abstraction.",
        a: "Removing unnecessary detail and keeping only the information needed to solve the problem.",
      },
      {
        q: "How does a linear search work?",
        a: "It checks each item in the list in turn until the target is found or the list ends.",
      },
      {
        q: "How does a binary search work and what does it require?",
        a: "It repeatedly halves a sorted list, checking the middle item. The data must already be sorted.",
      },
      {
        q: "How does bubble sort work?",
        a: "It compares adjacent items and swaps them if they are in the wrong order, repeating passes until no swaps are needed.",
      },
      {
        q: "How does merge sort work?",
        a: "It repeatedly splits the list into halves, sorts each half and merges the sorted halves back together.",
      },
    ],
    questions: [
      {
        q: "Which computational thinking technique removes unnecessary detail?",
        options: ["Abstraction", "Decomposition", "Iteration", "Validation"],
        answer: 0,
        explanation: "Abstraction ignores irrelevant detail to focus on the important features of a problem.",
      },
      {
        q: "Binary search requires the data to be…",
        options: ["Sorted", "Unsorted", "Stored in a stack", "Held in a database"],
        answer: 0,
        explanation: "Binary search only works correctly if the list is sorted.",
      },
      {
        q: "Which search checks every item in turn?",
        options: ["Linear search", "Binary search", "Merge sort", "Bubble sort"],
        answer: 0,
        explanation: "Linear search inspects each item one by one until it finds the target.",
      },
      {
        q: "Which sort repeatedly swaps adjacent items if they are out of order?",
        options: ["Bubble sort", "Merge sort", "Binary search", "Linear search"],
        answer: 0,
        explanation: "Bubble sort compares adjacent pairs and swaps them until the list is ordered.",
      },
      {
        q: "Merge sort works by…",
        options: [
          "Splitting the list, then merging sorted halves",
          "Swapping adjacent pairs",
          "Halving a sorted list",
          "Building a sorted section one item at a time",
        ],
        answer: 0,
        explanation: "Merge sort divides the list into halves, sorts them and merges the results.",
      },
    ],
  },

  "c2-t2": {
    overview:
      "Programming fundamentals are the building blocks of every program: variables, data types, control structures, subprograms and common data structures.",
    sections: [
      {
        heading: "Variables, constants and data types",
        points: [
          "A variable stores a value that can change while the program runs; a constant stores a fixed value that should not change.",
          "Core data types: integer (whole number), real/float (decimal), Boolean (true/false), character (single symbol) and string (text).",
          "Meaningful identifier names and consistent naming improve readability.",
        ],
      },
      {
        heading: "Control structures",
        points: [
          "Sequence: statements execute in order.",
          "Selection: IF/ELSE or CASE chooses a path based on a condition.",
          "Iteration: FOR loops are count-controlled; WHILE and REPEAT–UNTIL loops are condition-controlled.",
          "Operators include arithmetic (+ − * / MOD DIV), comparison (= != < > <= >=) and Boolean (AND OR NOT).",
        ],
      },
      {
        heading: "Subprograms",
        points: [
          "A function returns a value; a procedure does not.",
          "Parameters pass data into a subprogram; return statements pass data back.",
          "Subprograms reduce repetition, make code easier to read and test, and allow reuse.",
        ],
      },
      {
        heading: "Data structures and techniques",
        points: [
          "An array stores multiple values of the same type under one name, accessed by index (usually starting at 0).",
          "A record stores related fields of different types under one name.",
          "String handling includes length, substring, case conversion, concatenation and character access.",
          "File handling lets data persist: open, read, write and close text/CSV files.",
          "SQL can query a database: SELECT fields FROM table WHERE condition.",
          "Random numbers are useful for simulations and games.",
        ],
      },
    ],
    examTip:
      "In pseudocode, use consistent indentation and meaningful names. Structure and logic earn marks even if an examiner cannot run the code.",
    flashcards: [
      {
        q: "What is the difference between a variable and a constant?",
        a: "A variable's value can change while the program runs; a constant's value is fixed and should not change.",
      },
      {
        q: "Name the four main data types.",
        a: "Integer, real/float, Boolean and string (with character as a single symbol).",
      },
      {
        q: "What is the difference between FOR and WHILE loops?",
        a: "FOR loops are count-controlled and run a set number of times; WHILE loops are condition-controlled and run while a condition is true.",
      },
      {
        q: "What is the difference between a function and a procedure?",
        a: "A function returns a value; a procedure does not.",
      },
      {
        q: "What is an array?",
        a: "A data structure that stores multiple values of the same type under one name, accessed by index.",
      },
      {
        q: "What does MOD do?",
        a: "Returns the remainder after division. For example, 7 MOD 2 = 1.",
      },
    ],
    questions: [
      {
        q: "Which data type stores true or false?",
        options: ["Boolean", "Integer", "Real", "String"],
        answer: 0,
        explanation: "A Boolean variable has only two possible values: true or false.",
      },
      {
        q: "Which loop is count-controlled?",
        options: ["FOR", "WHILE", "REPEAT UNTIL", "IF"],
        answer: 0,
        explanation: "A FOR loop runs a specified number of times, so it is count-controlled.",
      },
      {
        q: "What does the MOD operator return?",
        options: ["The remainder after division", "The quotient", "The product", "The rounded value"],
        answer: 0,
        explanation: "MOD gives the remainder, e.g. 10 MOD 3 = 1.",
      },
      {
        q: "A function differs from a procedure because it…",
        options: [
          "Returns a value",
          "Cannot take parameters",
          "Must be called main",
          "Cannot use loops",
        ],
        answer: 0,
        explanation: "Functions return a value to the code that called them; procedures do not.",
      },
      {
        q: "An array index usually starts at…",
        options: ["0", "1", "-1", "10"],
        answer: 0,
        explanation: "In most languages, including Python, array indexing starts at 0.",
      },
    ],
  },

  "c2-t3": {
    overview:
      "Robust programs handle unexpected input and are proven to work. Learn defensive design, validation, authentication and how to plan effective testing.",
    sections: [
      {
        heading: "Defensive design",
        points: [
          "Defensive design anticipates misuse and prevents errors before they cause problems.",
          "Validation checks input is sensible: range, type, length, presence, format and lookup checks.",
          "Validation cannot guarantee the data is true — it only confirms it is in an acceptable format/range.",
          "Authentication confirms identity using passwords, 2FA, biometrics or CAPTCHA.",
          "Anticipating misuse includes planning for invalid input, missing files and unexpected user actions.",
        ],
      },
      {
        heading: "Testing",
        points: [
          "A test plan lists test data, the expected result and the purpose of each test.",
          "Normal data should be accepted; boundary data sits at the edges of the valid range; erroneous data should be rejected.",
          "Iterative testing happens during development; terminal (final) testing happens at the end against the requirements.",
        ],
      },
      {
        heading: "Errors and maintainability",
        points: [
          "A syntax error breaks the rules of the language and stops the program running.",
          "A logic error lets the program run but produces the wrong output.",
          "Comments, indentation and meaningful names make code easier to maintain and debug.",
        ],
      },
    ],
    examTip:
      "Validation and verification are different: validation checks format/range; verification checks accuracy (e.g. double entry or confirmation).",
    flashcards: [
      {
        q: "What is defensive design?",
        a: "Designing a program to anticipate and handle misuse, invalid input and unexpected situations.",
      },
      {
        q: "Name three validation checks.",
        a: "Range check, type check, length check, presence check, format check and lookup check.",
      },
      {
        q: "What are normal, boundary and erroneous test data?",
        a: "Normal data should be accepted; boundary data tests the edges of the valid range; erroneous data should be rejected.",
      },
      {
        q: "What is the difference between iterative and terminal testing?",
        a: "Iterative testing happens during development; terminal testing happens at the end against the requirements.",
      },
      {
        q: "What is the difference between a syntax error and a logic error?",
        a: "A syntax error breaks language rules and stops the program running; a logic error runs but produces the wrong result.",
      },
      {
        q: "Why are test plans useful?",
        a: "They make testing repeatable, ensure all cases are covered and provide evidence that the program works.",
      },
    ],
    questions: [
      {
        q: "Which of these is a validation check?",
        options: ["Range check", "Double entry", "Backup", "Encryption"],
        answer: 0,
        explanation: "Range checks validate input; double entry is a verification method.",
      },
      {
        q: "For a valid range of 1–10, which values are boundary data?",
        options: ["1 and 10", "0 and 11", "5 only", "-5 and 15"],
        answer: 0,
        explanation: "Boundary data sits at the edges of the valid range: 1 and 10.",
      },
      {
        q: "A logic error…",
        options: [
          "Allows the program to run but produces the wrong output",
          "Stops the program compiling",
          "Is a spelling mistake in a variable name",
          "Only occurs with invalid input",
        ],
        answer: 0,
        explanation: "Logic errors do not stop execution, but the result is incorrect.",
      },
      {
        q: "Authentication confirms…",
        options: [
          "The identity of a user",
          "That data is within range",
          "That the program has no bugs",
          "That a file is compressed",
        ],
        answer: 0,
        explanation: "Authentication verifies that a user is who they claim to be.",
      },
      {
        q: "Terminal testing happens…",
        options: [
          "At the end of development against the requirements",
          "After every line of code",
          "Only when the user reports a bug",
          "Before any code is written",
        ],
        answer: 0,
        explanation: "Terminal (final) testing checks the finished program against its requirements.",
      },
    ],
  },

  "c2-t4": {
    overview:
      "Logic gates and truth tables model digital decisions. Learn how AND, OR and NOT combine, and how to evaluate circuits and Boolean expressions.",
    sections: [
      {
        heading: "Logic gates",
        points: [
          "AND outputs 1 only when both inputs are 1.",
          "OR outputs 1 when at least one input is 1.",
          "NOT inverts the input: 1 becomes 0 and 0 becomes 1.",
        ],
      },
      {
        heading: "Truth tables",
        points: [
          "A truth table lists every possible input combination and the corresponding output.",
          "A circuit with n inputs needs 2^n rows: 2 inputs = 4 rows, 3 inputs = 8 rows.",
          "Add intermediate columns for each gate to reduce errors.",
        ],
      },
      {
        heading: "Combining gates",
        points: [
          "Evaluate the gates closest to the inputs first, then work towards the output.",
          "Boolean expressions use AND (∧ or ·), OR (∨ or +) and NOT (¬ or an overbar).",
          "Check the final output for every input combination, not just the obvious ones.",
        ],
      },
    ],
    examTip:
      "Show intermediate columns in truth tables. Even if the final column is wrong, correct intermediate work can earn method marks.",
    flashcards: [
      {
        q: "Describe the AND gate.",
        a: "It outputs 1 only when both inputs are 1; otherwise it outputs 0.",
      },
      {
        q: "Describe the OR gate.",
        a: "It outputs 1 when at least one input is 1; it outputs 0 only when both inputs are 0.",
      },
      {
        q: "Describe the NOT gate.",
        a: "It inverts its single input: 1 becomes 0 and 0 becomes 1.",
      },
      {
        q: "How many rows does a truth table need for n inputs?",
        a: "2^n rows. Two inputs need 4 rows; three inputs need 8 rows.",
      },
      {
        q: "What is the output of A AND B when A = 1 and B = 0?",
        a: "0, because AND outputs 1 only when both inputs are 1.",
      },
      {
        q: "How do you evaluate a combined logic circuit?",
        a: "Work from the inputs through each gate in turn, calculating intermediate outputs before the final gate.",
      },
    ],
    questions: [
      {
        q: "An AND gate outputs 1 when…",
        options: ["Both inputs are 1", "At least one input is 1", "Both inputs are 0", "The inputs are different"],
        answer: 0,
        explanation: "AND requires both inputs to be 1.",
      },
      {
        q: "An OR gate outputs 0 when…",
        options: ["Both inputs are 0", "At least one input is 1", "Both inputs are 1", "The inputs are different"],
        answer: 0,
        explanation: "OR outputs 0 only when every input is 0.",
      },
      {
        q: "A NOT gate…",
        options: ["Inverts the input", "Adds inputs", "Multiplies inputs", "Stores a value"],
        answer: 0,
        explanation: "NOT reverses the input value.",
      },
      {
        q: "How many rows are in a truth table with 2 inputs?",
        options: ["4", "2", "8", "16"],
        answer: 0,
        explanation: "2 inputs give 2^2 = 4 possible combinations.",
      },
      {
        q: "What is the output of (1 AND 0) OR 1?",
        options: ["1", "0", "10", "Undefined"],
        answer: 0,
        explanation: "(1 AND 0) = 0, then 0 OR 1 = 1.",
      },
    ],
  },

  "c2-t5": {
    overview:
      "Programs are written in languages and translated for the CPU. Learn the difference between high- and low-level languages, how translators work and what an IDE provides.",
    sections: [
      {
        heading: "High-level and low-level languages",
        points: [
          "High-level languages are human-readable, portable and easier to debug and maintain (e.g. Python, Java, C#).",
          "Low-level languages are close to the hardware. Machine code is binary; assembly language uses mnemonics.",
          "Low-level code can be very fast and hardware-specific, but it is harder to write and less portable.",
        ],
      },
      {
        heading: "Translators",
        points: [
          "A compiler translates the whole program into machine code before it runs. It reports errors after compiling and produces an executable.",
          "An interpreter translates and executes one line at a time. It stops at the first error and is useful during development.",
          "An assembler translates assembly language into machine code.",
          "Compiled programs usually run faster; interpreted programs are more portable and easier to test line by line.",
        ],
      },
      {
        heading: "IDEs",
        points: [
          "A code editor with syntax highlighting and auto-complete.",
          "A debugger with breakpoints and variable watches to inspect a running program.",
          "Error diagnostics that identify syntax errors.",
          "Run/build tools and file management within one environment.",
        ],
      },
    ],
    examTip:
      "Compare compiler and interpreter using translation timing, error reporting, execution speed and distribution. Do not just define them.",
    flashcards: [
      {
        q: "What is the difference between high-level and low-level languages?",
        a: "High-level languages are human-readable and portable; low-level languages are close to hardware, such as assembly or machine code.",
      },
      {
        q: "How does a compiler work?",
        a: "It translates the whole program into machine code before execution and produces an executable file.",
      },
      {
        q: "How does an interpreter work?",
        a: "It translates and executes the program one line at a time, stopping at the first error.",
      },
      {
        q: "What does an assembler do?",
        a: "Translates assembly language into machine code.",
      },
      {
        q: "Name four IDE features.",
        a: "Code editor, syntax highlighting, debugger/breakpoints, variable watch, auto-complete, error diagnostics and run tools.",
      },
      {
        q: "Give one advantage and one disadvantage of a compiler.",
        a: "Advantage: the compiled program runs quickly without the compiler. Disadvantage: you must recompile after every change and errors are only reported after compilation.",
      },
    ],
    questions: [
      {
        q: "Which of these is a high-level language?",
        options: ["Python", "Assembly", "Machine code", "Binary"],
        answer: 0,
        explanation: "Python is a high-level, human-readable programming language.",
      },
      {
        q: "A compiler…",
        options: [
          "Translates the whole program before it runs",
          "Executes the program line by line",
          "Converts assembly into machine code",
          "Only finds runtime errors",
        ],
        answer: 0,
        explanation: "A compiler translates the entire program into machine code before execution.",
      },
      {
        q: "An interpreter…",
        options: [
          "Stops at the first error it finds",
          "Produces an executable file",
          "Translates the whole program at once",
          "Always runs faster than compiled code",
        ],
        answer: 0,
        explanation: "An interpreter executes line by line, so it stops when it reaches an error.",
      },
      {
        q: "Which IDE feature lets you pause execution and inspect variables?",
        options: [
          "Debugger with breakpoints",
          "Syntax highlighting",
          "Auto-complete",
          "File explorer",
        ],
        answer: 0,
        explanation: "Breakpoints pause the program so you can inspect variable values in the debugger.",
      },
      {
        q: "Assembly language is translated by a(n)…",
        options: ["Assembler", "Compiler", "Interpreter", "Linker"],
        answer: 0,
        explanation: "An assembler converts assembly language into machine code.",
      },
    ],
  },
};

export const FLASHCARD_TOTAL = Object.values(THEORY_CONTENT).reduce(
  (total, content) => total + content.flashcards.length,
  0,
);

export const QUESTION_TOTAL = Object.values(THEORY_CONTENT).reduce(
  (total, content) => total + content.questions.length,
  0,
);
