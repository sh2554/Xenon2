import { THEORY_CONTENT } from "../data/theoryContent";

const CS = "https://www.csnewbs.com";

export const SUGGESTIONS = [
  "How do I structure an 8 marker?",
  "Explain the fetch-decode-execute cycle",
  "Compare compiler vs interpreter",
  "Bubble, merge & insertion sort",
  "Convert 42 to binary and hex",
  "Explain a Python for loop",
];

export const createGreeting = (name) => {
  const first = (name || "").trim().split(/\s+/)[0];
  return {
    id: "greeting",
    role: "assistant",
    text: `Hi${first ? ` ${first}` : ""} — I'm Xenon, your OCR GCSE Computer Science & Python assistant. Ask me about any CSNewbs topic (Paper 1 or Paper 2), Python syntax, number conversions, or how to write top-band 8-mark essays.`,
  };
};

function escapeRegExp(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function normalizeText(raw) {
  return String(raw || "")
    .toLowerCase()
    .replace(/[–—-]/g, " ")
    .replace(/[?!.,'":;()]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function matchTerm(text, term) {
  const clean = normalizeText(term);
  if (!clean) return false;
  // Use word boundaries so short terms like "ram", "ip", or "rom" don't match inside other words
  const pattern = new RegExp(`(?:^|\\s)${escapeRegExp(clean)}(?:$|\\s|s\\b)`);
  return pattern.test(text);
}

function tryNumberConversion(raw) {
  const text = raw.trim().toLowerCase();

  const denToBin = text.match(/\b(\d{1,4})\s+(?:in|to|into|as)\s+binary\b/) || text.match(/\bbinary\s+(?:of|for)\s+(\d{1,4})\b/);
  if (denToBin) {
    const n = Number(denToBin[1]);
    if (n >= 0 && n <= 4095) {
      const bin = n.toString(2).padStart(n <= 255 ? 8 : 12, "0");
      const weights = [128, 64, 32, 16, 8, 4, 2, 1];
      const used = n <= 255
        ? weights.filter((_, i) => bin[i] === "1").join(" + ") || "0"
        : bin;
      return {
        topic: "Number Systems · Conversion",
        text: `**${n}** in binary is **${bin}**${n <= 255 ? " (8-bit)" : ""}.\n\nUsing place values (${n <= 255 ? "128, 64, 32, 16, 8, 4, 2, 1" : "powers of 2"}):\n${n} = ${used}`,
        tip: "In OCR exams, always write 8-bit binary with leading zeros (e.g. 00101010) unless told otherwise.",
        link: { label: "CSNewbs: Number Systems (2.4a)", url: `${CS}/gcse-ocr-2-4a-numbersystems` },
      };
    }
  }

  const denToHex = text.match(/\b(\d{1,4})\s+(?:in|to|into|as)\s+hex(?:adecimal)?\b/) || text.match(/\bhex(?:adecimal)?\s+(?:of|for)\s+(\d{1,4})\b/);
  if (denToHex) {
    const n = Number(denToHex[1]);
    if (n >= 0 && n <= 65535) {
      const hex = n.toString(16).toUpperCase().padStart(n <= 255 ? 2 : 4, "0");
      const high = Math.floor(n / 16);
      const low = n % 16;
      return {
        topic: "Number Systems · Conversion",
        text: `**${n}** in hexadecimal is **${hex}**.\n\n**Method (÷ 16):**\n• ${n} ÷ 16 = **${high}** remainder **${low}**\n• Convert each digit (10=A, 11=B, 12=C, 13=D, 14=E, 15=F) → **${hex}**`,
        link: { label: "CSNewbs: Number Systems (2.4a)", url: `${CS}/gcse-ocr-2-4a-numbersystems` },
      };
    }
  }

  const binToDen = text.match(/\b([01]{2,12})\s+(?:in|to|into|as)\s+(?:denary|decimal)\b/) || text.match(/\b(?:denary|decimal)\s+(?:of|for)\s+([01]{2,12})\b/);
  if (binToDen) {
    const bits = binToDen[1];
    const value = parseInt(bits, 2);
    const terms = [];
    for (let i = 0; i < bits.length; i += 1) {
      if (bits[i] === "1") terms.push(2 ** (bits.length - 1 - i));
    }
    return {
      topic: "Number Systems · Conversion",
      text: `Binary **${bits}** in denary is **${value}**.\n\nAdd the column weights where there is a 1:\n${terms.join(" + ") || "0"} = **${value}**`,
      link: { label: "CSNewbs: Number Systems (2.4a)", url: `${CS}/gcse-ocr-2-4a-numbersystems` },
    };
  }

  const binToHex = text.match(/\b([01]{4,16})\s+(?:in|to|into|as)\s+hex(?:adecimal)?\b/);
  if (binToHex) {
    const padded = binToHex[1].padStart(Math.ceil(binToHex[1].length / 4) * 4, "0");
    const nibbles = padded.match(/.{4}/g) || [];
    const hexDigits = nibbles.map((n) => parseInt(n, 2).toString(16).toUpperCase());
    return {
      topic: "Number Systems · Conversion",
      text: `Binary **${padded}** in hexadecimal is **${hexDigits.join("")}**.\n\nSplit into 4-bit nibbles:\n${nibbles.map((n, i) => `• ${n} = ${parseInt(n, 2)} → **${hexDigits[i]}**`).join("\n")}`,
      link: { label: "CSNewbs: Number Systems (2.4a)", url: `${CS}/gcse-ocr-2-4a-numbersystems` },
    };
  }

  return null;
}

const KNOWLEDGE = [
  /* ── Exam Technique & 8-Marker ───────────────────────── */
  {
    id: "eight-marker",
    topic: "Exam Technique · 8-Mark Extended Response",
    phrases: [
      "8 marker",
      "8 mark",
      "eight marker",
      "eight mark",
      "essay structure",
      "8 mark essay",
      "extended response",
      "level of response",
      "qwc",
      "discuss question",
    ],
    keywords: ["8", "marker", "essay", "structure", "discuss", "evaluate", "stakeholders", "conclusion", "judgement"],
    text:
      "OCR J277 8-mark questions (marked with an asterisk *) are graded using **Level of Response (LoR)** bands — not 1 mark per bullet. To reach **Level 3 (6–8 marks)** you need balanced analysis, scenario links, and a justified conclusion.\n\n" +
      "**The 5-Part Xenon 8-Marker Structure:**\n" +
      "1. **Unpack the prompt (1 min):** Identify the **scenario**, the **stakeholders** (users, company, staff, environment), and every required strand (e.g. *ethical, legal, environmental, cultural, privacy*).\n" +
      "2. **Positives / Benefits (2 PEEL paragraphs):** **P**oint → **E**xplain *how/why* → **E**xample / **L**ink directly back to the scenario.\n" +
      "3. **Negatives / Drawbacks (2 PEEL paragraphs):** Cover risks for other stakeholders (privacy, digital divide, job displacement, e-waste, energy use, lock-in).\n" +
      "4. **Legal Issues (only if relevant):** Name the exact UK Act (**Data Protection Act 2018 / UK GDPR**, **Computer Misuse Act 1990**, **Copyright, Designs and Patents Act 1988**) and explain *how* it applies to this case.\n" +
      "5. **Justified Conclusion (essential for 7–8 marks):** Weigh both sides and give a clear judgement (*\"Overall, the benefits outweigh the drawbacks provided that...\"*).",
    code:
      "Paragraph template (PEEL):\n" +
      "• Point:     One environmental drawback for [scenario] is...\n" +
      "• Explain:   This happens because...\n" +
      "• Link:      In this scenario, that affects [stakeholder] by...\n\n" +
      "Conclusion template:\n" +
      "• Judgement: Overall, I think [X] is justified / not justified because...\n" +
      "• Balance:   While [benefit] helps [stakeholder], [drawback] is more significant unless [mitigation].",
    tip: "Never just list bullet points or write generic pros/cons without mentioning the specific company, device or people in the question — unapplied answers are capped in Level 1–2.",
    link: { label: "CSNewbs: Impacts of Technology (6.1a)", url: `${CS}/gcse-ocr-6-1a-impactsoftechnology` },
  },
  {
    id: "command-words",
    topic: "Exam Technique · OCR Command Words",
    phrases: ["command words", "state vs describe", "describe vs explain", "what does evaluate mean"],
    keywords: ["command", "state", "identify", "describe", "explain", "compare", "justify", "outline"],
    text:
      "Matching your answer length to OCR command words stops you dropping easy marks:\n" +
      "• **State / Identify / Give:** Short fact or keyword (no explanation needed).\n" +
      "• **Outline / Describe:** Say *what* happens or *what* something looks like (steps or characteristics).\n" +
      "• **Explain:** Say *how* or *why* using connectives (*\"so that...\", \"because...\", \"which means...\"*) — usually 2 marks per explained point.\n" +
      "• **Compare:** Cover both items directly using words like *whereas / however*.\n" +
      "• **Discuss / Evaluate:** Balanced arguments applied to the scenario + a justified conclusion.",
    tip: "If a question is worth 4 marks and asks you to 'Explain two reasons', aim for 2 distinct points, each with a clear 'because / so that' expansion.",
  },
  {
    id: "trace-tables",
    topic: "Exam Technique · Trace Tables",
    phrases: ["trace table", "dry run", "trace an algorithm", "how to do a trace table"],
    keywords: ["trace", "dry", "variables", "output", "step"],
    text:
      "A **trace table** tracks every variable and output line by line as an algorithm executes.\n\n" +
      "**Steps for full marks:**\n" +
      "1. Write one column per variable (plus `Output` if the code prints).\n" +
      "2. Move to a **new row** whenever a loop repeats or a variable changes inside a new iteration.\n" +
      "3. Only write in a cell when that variable's value changes (or copy cleanly if the exam table expects it), and cross out mistakes neatly instead of overwriting.\n" +
      "4. Double-check `<` vs `<=` loop boundaries and 0-based array indexes!",
    tip: "Watch out for MOD (remainder) and DIV (integer division) in OCR trace tables — e.g. 17 DIV 5 = 3 and 17 MOD 5 = 2.",
    link: { label: "CSNewbs: Designing Algorithms (1.2)", url: `${CS}/gcse-ocr-1-2-designingalgorithms` },
  },

  /* ── Paper 1 · 1.1–1.3 Systems Architecture ────────────── */
  {
    id: "cpu-architecture",
    topic: "Paper 1 · 1.1a The CPU & Von Neumann Architecture",
    phrases: ["von neumann", "cpu components", "parts of the cpu", "registers", "program counter", "memory address register"],
    keywords: ["cpu", "alu", "cu", "control", "unit", "mar", "mdr", "pc", "accumulator", "acc", "register", "registers", "von", "neumann", "buses"],
    text:
      "The **CPU (Central Processing Unit)** processes data and instructions using the **Von Neumann architecture**, where both programs (instructions) and data share the same RAM and buses.\n\n" +
      "**Key CPU Components:**\n" +
      "• **ALU (Arithmetic Logic Unit):** Performs arithmetic (`+`, `-`, `*`, `/`) and logical comparisons (`<`, `>`, `=`, `AND`, `OR`).\n" +
      "• **CU (Control Unit):** Coordinates the CPU, decodes instructions, and sends control signals over the control bus.\n" +
      "• **Cache:** Small, ultra-fast volatile memory inside/near the CPU holding frequently used instructions/data.\n\n" +
      "**4 Core Registers:**\n" +
      "• **PC (Program Counter):** Holds the memory address of the *next* instruction to fetch.\n" +
      "• **MAR (Memory Address Register):** Holds the address of the memory location currently being read from or written to.\n" +
      "• **MDR (Memory Data Register):** Holds the data or instruction just fetched from (or about to be written to) memory.\n" +
      "• **ACC (Accumulator):** Stores intermediate results from the ALU.",
    tip: "Don't confuse MAR and MDR: MAR = Address, MDR = Data/Instruction.",
    link: { label: "CSNewbs: The CPU (1.1a)", url: `${CS}/gcse-ocr-1-1a-cpu` },
  },
  {
    id: "fde-cycle",
    topic: "Paper 1 · 1.1b Fetch–Decode–Execute Cycle",
    phrases: ["fetch decode execute", "fetch execute cycle", "fde cycle", "how does the cpu work"],
    keywords: ["fetch", "decode", "execute", "fde", "cycle", "incremented", "instruction"],
    text:
      "The CPU runs continuously using the **Fetch–Decode–Execute (FDE) cycle**:\n\n" +
      "1. **Fetch:**\n" +
      "   • The address in the **PC** is copied to the **MAR**.\n" +
      "   • The address travels along the address bus to RAM; the instruction at that address returns along the data bus into the **MDR**.\n" +
      "   • The **PC is incremented** by 1 so it points to the next instruction.\n" +
      "2. **Decode:**\n" +
      "   • The **Control Unit (CU)** decodes the instruction in the MDR/CIR to work out what operation is needed.\n" +
      "3. **Execute:**\n" +
      "   • The instruction is carried out (e.g. ALU performs a calculation and stores the result in the **ACC**, or data is read/written in memory).",
    tip: "In 4–6 mark FDE questions, always name the registers (PC, MAR, MDR, ACC) and state that the PC increments during Fetch.",
    link: { label: "CSNewbs: The Fetch–Execute Cycle (1.1b)", url: `${CS}/gcse-ocr-1-1b-fetchexecute` },
  },
  {
    id: "cpu-performance",
    topic: "Paper 1 · 1.2 CPU Performance",
    phrases: ["cpu performance", "clock speed", "cache size", "number of cores", "what makes a cpu faster"],
    keywords: ["clock", "speed", "ghz", "mhz", "cores", "core", "cache", "performance", "parallel"],
    text:
      "Three main factors affect CPU performance:\n\n" +
      "• **Clock Speed (Hz / GHz):** Number of FDE cycles executed per second (3 GHz = 3 billion cycles/sec). Higher clock speed → more instructions processed per second.\n" +
      "• **Cache Size:** Fast memory close to the CPU storing frequently accessed data/instructions. Larger cache → fewer slow trips to RAM.\n" +
      "• **Number of Cores:** Independent processing units that can carry out separate FDE cycles simultaneously (parallel processing). Note: doubling cores doesn't always double speed because some tasks are sequential and cores must communicate.",
    tip: "Always connect the factor to FDE cycles or RAM access — e.g. 'more cache reduces slower fetches from RAM', not just 'it makes the PC faster'.",
    link: { label: "CSNewbs: CPU Performance (1.2)", url: `${CS}/gcse-ocr-1-2-cpuperformance` },
  },
  {
    id: "embedded-systems",
    topic: "Paper 1 · 1.3 Embedded Systems",
    phrases: ["embedded system", "embedded systems", "general purpose"],
    keywords: ["embedded", "dedicated", "appliance", "firmware", "microcontroller"],
    text:
      "An **embedded system** is a computer system built into a larger mechanical or electrical device to carry out **one dedicated function**.\n\n" +
      "• **Characteristics:** Low power, cheap to manufacture, reliable, minimal memory/storage, software usually stored on ROM (firmware) and rarely updated.\n" +
      "• **Examples:** Washing machine controller, microwave, dishwasher, car engine management (ECU), traffic lights, pacemaker.\n" +
      "• **Contrast with general-purpose systems (PC/laptop):** Can run many different applications and have upgradable hardware/software.",
    link: { label: "CSNewbs: Embedded Systems (1.3)", url: `${CS}/gcse-ocr-1-3-embeddedsystems` },
  },

  /* ── Paper 1 · 2.1–2.5 Memory, Storage & Data ────────── */
  {
    id: "primary-storage",
    topic: "Paper 1 · 2.1 Primary Storage (RAM, ROM & Virtual Memory)",
    phrases: ["primary storage", "ram vs rom", "virtual memory", "volatile memory", "what is ram", "what is rom"],
    keywords: ["ram", "rom", "volatile", "virtual", "memory", "bios", "bootstrap", "paging", "thrashing"],
    text:
      "**Primary storage** is memory directly accessible by the CPU:\n\n" +
      "• **RAM (Random Access Memory):** **Volatile** (loses data when power is off), read/write. Stores the OS, open applications, and data currently in use.\n" +
      "• **ROM (Read-Only Memory):** **Non-volatile** (keeps data without power), read-only. Stores the start-up instructions (**BIOS / bootstrap**) that load the OS.\n" +
      "• **Virtual Memory:** When RAM is full, the OS temporarily moves inactive pages of data from RAM onto **secondary storage** (HDD/SSD) so more programs can stay open. Swapping pages back and forth is much slower than RAM (excessive swapping is called *disk thrashing*).",
    tip: "Upgrading RAM reduces reliance on virtual memory, speeding up multitasking because RAM is far faster than secondary storage.",
    link: { label: "CSNewbs: Primary Storage (2.1)", url: `${CS}/gcse-ocr-2-1-primarystorage` },
  },
  {
    id: "secondary-storage",
    topic: "Paper 1 · 2.2 Secondary Storage (HDD, SSD, Optical)",
    phrases: ["secondary storage", "magnetic vs solid state", "hdd vs ssd", "optical storage", "storage devices"],
    keywords: ["secondary", "storage", "hdd", "ssd", "solid", "magnetic", "optical", "cd", "dvd", "blu", "capacity", "durability", "portability"],
    text:
      "**Secondary storage** is **non-volatile** storage needed to keep programs, OS, and user files permanently when power is off.\n\n" +
      "**Three Main Types:**\n" +
      "• **Magnetic (HDD / Tape):** Uses magnetised platters & moving read/write heads. High capacity, cheap per GB, but slower, noisy, and fragile if dropped.\n" +
      "• **Solid State (SSD / USB / SD card):** Uses flash memory with **no moving parts**. Very fast, silent, durable, low power, lightweight, but higher cost per GB.\n" +
      "• **Optical (CD, DVD, Blu-ray):** Uses lasers to read pits and lands. Cheap and portable for distributing media/backups, but low capacity, slow, and scratches easily.\n\n" +
      "**The 6 OCR Comparison Criteria:** Capacity, Speed, Portability, Durability, Reliability, Cost.",
    tip: "In 'recommend a storage device' questions, pick one type and justify it using at least 2–3 of the 6 criteria matched to the user's scenario.",
    link: { label: "CSNewbs: Secondary Storage (2.2)", url: `${CS}/gcse-ocr-2-2-secondarystorage` },
  },
  {
    id: "data-units",
    topic: "Paper 1 · 2.3 Data Units",
    phrases: ["data units", "bits and bytes", "nibble", "kilobyte", "megabyte", "gigabyte", "terabyte", "petabyte"],
    keywords: ["bit", "nibble", "byte", "kb", "mb", "gb", "tb", "pb", "kib", "mib", "units"],
    text:
      "**Data Storage Units (smallest to largest):**\n" +
      "• **Bit (b):** Single binary digit (`0` or `1`)\n" +
      "• **Nibble:** 4 bits (one hexadecimal digit)\n" +
      "• **Byte (B):** 8 bits\n" +
      "• **Kilobyte (KB):** 1,000 bytes (or 1,024 bytes in KiB)\n" +
      "• **Megabyte (MB):** 1,000 KB\n" +
      "• **Gigabyte (GB):** 1,000 MB\n" +
      "• **Terabyte (TB):** 1,000 GB\n" +
      "• **Petabyte (PB):** 1,000 TB",
    tip: "OCR accepts 1000 (decimal) for paper calculations — e.g. bits → ÷ 8 for bytes → ÷ 1000 for KB → ÷ 1000 for MB!",
    link: { label: "CSNewbs: Units (2.3)", url: `${CS}/gcse-ocr-2-3-dataunits` },
  },
  {
    id: "number-systems",
    topic: "Paper 1 · 2.4a Number Systems (Binary, Denary & Hex)",
    phrases: ["what is binary", "what is hex", "hexadecimal", "number systems", "why use hex", "why hexadecimal"],
    keywords: ["binary", "denary", "hex", "hexadecimal", "base", "nibble", "nibbles"],
    text:
      "Computers use **binary (base 2)** because transistors have two states: off (`0`) and on (`1`).\n\n" +
      "• **Binary (base 2):** Column weights are `128, 64, 32, 16, 8, 4, 2, 1`.\n" +
      "• **Denary (base 10):** Everyday numbers `0–9`.\n" +
      "• **Hexadecimal (base 16):** Uses `0–9` and `A–F` (`A=10, B=11, C=12, D=13, E=14, F=15`). One hex digit = **4 bits (1 nibble)**, so two hex digits = 1 byte.\n\n" +
      "**Why humans use Hex instead of Binary:**\n" +
      "• Much shorter and easier to read/remember (e.g. `#38BDF8` or MAC address `A4:5E:60...`).\n" +
      "• Less likely to make transcription mistakes, and converts easily 4 bits at a time.",
    tip: "Ask me to convert any number directly — e.g. 'convert 173 to binary' or 'convert 10110110 to hex'.",
    link: { label: "CSNewbs: Number Systems (2.4a)", url: `${CS}/gcse-ocr-2-4a-numbersystems` },
  },
  {
    id: "binary-addition-shifts",
    topic: "Paper 1 · 2.4b Binary Addition & Binary Shifts",
    phrases: ["binary addition", "binary shift", "left shift", "right shift", "overflow error"],
    keywords: ["addition", "overflow", "shift", "shifts", "carry", "multiply", "divide"],
    text:
      "**Binary Addition Rules:**\n" +
      "• `0 + 0 = 0`\n" +
      "• `0 + 1 = 1`\n" +
      "• `1 + 1 = 0` carry `1` (`10`)\n" +
      "• `1 + 1 + 1 = 1` carry `1` (`11`)\n" +
      "• **Overflow Error:** Occurs when an 8-bit addition produces a 9th bit that doesn't fit in the 8-bit register, causing an incorrect value.\n\n" +
      "**Binary Shifts:**\n" +
      "• **Left shift by `n` places:** Multiplies by 2ⁿ (1 place = ×2, 2 places = ×4, 3 places = ×8), filling right with `0`s.\n" +
      "• **Right shift by `n` places:** Divides by 2ⁿ (1 place = ÷2, 2 places = ÷4), dropping bits on the right (which can cause **loss of precision / rounding**).",
    link: { label: "CSNewbs: Binary Addition & Shifts (2.4b)", url: `${CS}/gcse-ocr-2-4b-binaryadditionshifts` },
  },
  {
    id: "character-storage",
    topic: "Paper 1 · 2.4c Character Storage (ASCII & Unicode)",
    phrases: ["ascii vs unicode", "character set", "character sets", "what is ascii", "what is unicode"],
    keywords: ["ascii", "unicode", "character", "characters", "utf", "extended"],
    text:
      "A **character set** is the complete list of characters a computer can represent, each mapped to a unique binary code.\n\n" +
      "• **ASCII:** Uses **7 bits** (2⁷ = 128 characters: English letters, digits, punctuation, control codes). **Extended ASCII** uses 8 bits (256 characters).\n" +
      "• **Unicode:** Uses **16 or 32 bits** per character, supporting over 140,000 characters — covering every world alphabet, maths symbols, and emojis.\n" +
      "• **Trade-off:** Unicode can represent far more characters than ASCII, but uses more bits per character (larger file size).",
    tip: "Character codes are sequential in ASCII: if 'A' is 65 (01000001), then 'B' is 66 and 'C' is 67.",
    link: { label: "CSNewbs: Character Storage (2.4c)", url: `${CS}/gcse-ocr-2-4c-characterstorage` },
  },
  {
    id: "image-storage",
    topic: "Paper 1 · 2.4d Image Storage",
    phrases: ["image storage", "bitmap image", "colour depth", "color depth", "image file size"],
    keywords: ["bitmap", "pixel", "pixels", "resolution", "colour", "color", "depth", "metadata", "image"],
    text:
      "**Bitmap images** are stored as a grid of **pixels**, where each pixel's colour is stored as a binary number.\n\n" +
      "• **Resolution:** Width × height in pixels (e.g. `1920 × 1080`). Higher resolution = sharper image, larger file size.\n" +
      "• **Colour Depth:** Number of bits per pixel. With `n` bits, you can store 2ⁿ colours (e.g. 8 bits = 256 colours). Higher colour depth = more realistic colours, larger file size.\n" +
      "• **Metadata:** Extra data stored in the image file (width, height, colour depth, date/time, camera settings, GPS location) so the computer knows how to display it.\n" +
      "• **File Size (bits):** `Width × Height × Colour depth` (then `÷ 8` for bytes).",
    link: { label: "CSNewbs: Image Storage (2.4d)", url: `${CS}/gcse-ocr-2-4d-imagestorage` },
  },
  {
    id: "sound-storage",
    topic: "Paper 1 · 2.4e Sound Storage",
    phrases: ["sound storage", "audio storage", "sample rate", "bit depth", "sound file size"],
    keywords: ["sound", "audio", "analogue", "sampling", "sample", "hertz", "amplitude", "adc"],
    text:
      "Sound waves are **analogue** (continuous) and must be converted to **digital** binary via an ADC (Analogue-to-Digital Converter) by **sampling** the amplitude at regular intervals.\n\n" +
      "• **Sample Rate (Hz):** Number of samples taken per second (e.g. 44,100 Hz). Higher sample rate → wave matches original closer, better quality, larger file.\n" +
      "• **Bit Depth:** Number of bits used to store each sample's amplitude. Higher bit depth → greater dynamic range/accuracy, larger file.\n" +
      "• **Duration (s):** Length of the recording.\n" +
      "• **File Size (bits):** `Sample rate × Bit depth × Duration` (× channels if stereo).",
    link: { label: "CSNewbs: Sound Storage (2.4e)", url: `${CS}/gcse-ocr-2-4e-soundstorage` },
  },
  {
    id: "compression",
    topic: "Paper 1 · 2.5 Compression (Lossy vs Lossless)",
    phrases: ["lossy vs lossless", "lossy compression", "lossless compression", "why compress"],
    keywords: ["compression", "compress", "lossy", "lossless", "jpeg", "mp3", "png", "flac", "zip", "rle"],
    text:
      "**Compression** reduces file size so files take less storage space, transfer faster over networks, and fit email/upload limits.\n\n" +
      "• **Lossy Compression (e.g. JPEG, MP3, MP4):** Permanently removes unnoticeable data (high frequencies, subtle colour differences) for much smaller files. Cannot restore the original.\n" +
      "• **Lossless Compression (e.g. PNG, FLAC, ZIP, RLE):** Finds patterns without deleting any data, so the original file can be reconstructed **bit-for-bit**. Essential for **text, code, and executable programs** where losing 1 character breaks the file.",
    tip: "In exams: always pick Lossless for text/code/legal documents and Lossy for photos/music/video streaming where smaller file size matters more than exact perfection.",
    link: { label: "CSNewbs: Compression (2.5)", url: `${CS}/gcse-ocr-2-5-compression` },
  },

  /* ── Paper 1 · 3.1–3.2 Networks & Protocols ──────────── */
  {
    id: "network-types",
    topic: "Paper 1 · 3.1a Network Types & Performance",
    phrases: ["lan vs wan", "network types", "network performance", "what affects network speed"],
    keywords: ["lan", "wan", "wlan", "bandwidth", "latency", "interference", "network"],
    text:
      "• **LAN (Local Area Network):** Covers a small geographical area on one site (home, school, office). Hardware is usually owned by the organisation.\n" +
      "• **WAN (Wide Area Network):** Covers a large geographical area connecting multiple LANs, typically using leased telecom infrastructure. The **internet** is the largest WAN.\n" +
      "• **WLAN:** Wireless LAN using Wi-Fi.\n\n" +
      "**Factors Affecting Network Performance:**\n" +
      "• **Bandwidth** (max data capacity per second), **Number of concurrent users** sharing it, **Transmission media** (fibre > copper > Wi-Fi), **Interference/obstructions** (walls/distance), and **Hardware** (switch/router speed).",
    link: { label: "CSNewbs: Network Types & Performance (3.1a)", url: `${CS}/gcse-ocr-3-1a-networkperformance` },
  },
  {
    id: "network-hardware-models",
    topic: "Paper 1 · 3.1b Network Hardware, Client-Server, P2P & Internet",
    phrases: ["client server", "peer to peer", "network hardware", "what is dns", "mac vs ip", "internet vs www", "cloud computing"],
    keywords: ["nic", "switch", "router", "wap", "dns", "mac", "ip", "client", "server", "peer", "p2p", "cloud", "hosting", "www"],
    text:
      "**Network Hardware:**\n" +
      "• **NIC:** Network Interface Card allowing a device to connect to a network (has a built-in MAC address).\n" +
      "• **Switch:** Connects devices inside a LAN and forwards frames to the specific destination using **MAC addresses**.\n" +
      "• **Router:** Connects different networks (e.g. your LAN to the internet) and routes packets using **IP addresses**.\n" +
      "• **WAP:** Wireless Access Point allowing Wi-Fi devices to join a wired network.\n\n" +
      "**Network Models:**\n" +
      "• **Client–Server:** Central server manages files, backups, security and logins (best for schools/businesses, but server is a single point of failure).\n" +
      "• **Peer-to-Peer (P2P):** Equal devices share files directly with no central server (cheap/easy setup, harder to secure/back up).\n\n" +
      "**The Internet & DNS:**\n" +
      "• **Internet** = global physical network of networks; **WWW** = web pages accessed over it via HTTP/HTTPS.\n" +
      "• **DNS (Domain Name System):** Translates domain names (`xenoncode.xyz`) into IP addresses.\n" +
      "• **Cloud Computing:** Remote servers storing files/running apps over the internet (accessible anywhere, auto-backup, scalable, but needs internet & raises privacy/security considerations).",
    link: { label: "CSNewbs: Network Hardware & Internet (3.1b)", url: `${CS}/gcse-ocr-3-1b-hardwareinternet` },
  },
  {
    id: "topologies-media",
    topic: "Paper 1 · 3.2a Topologies & Wired/Wireless",
    phrases: ["star vs mesh", "network topology", "star topology", "mesh topology", "wired vs wireless", "fibre optic"],
    keywords: ["topology", "topologies", "star", "mesh", "ethernet", "fibre", "copper", "wifi", "bluetooth"],
    text:
      "**Network Topologies:**\n" +
      "• **Star:** Every device connects to a central **switch**. Easy to add devices and one broken cable doesn't affect others — *but* if the central switch fails, the whole network drops.\n" +
      "• **Mesh (Full or Partial):** Devices connect directly to multiple other devices (no central point of failure; self-healing routing; great for wireless/military/IoT — *but* expensive/complex cabling if wired).\n\n" +
      "**Wired vs Wireless:**\n" +
      "• **Ethernet (Copper / Fibre Optic):** Faster, higher bandwidth, reliable, immune to wireless interference, harder to intercept — Fibre uses light pulses for huge speeds & long distances.\n" +
      "• **Wireless (Wi-Fi / Bluetooth):** Portable, no trip-hazard cables, easy to add guests — slower, shorter range, blocked by thick walls, needs **encryption** (WPA2/WPA3) to prevent eavesdropping.",
    link: { label: "CSNewbs: Wired & Wireless Networks (3.2a)", url: `${CS}/gcse-ocr-3-2a-wiredwireless` },
  },
  {
    id: "protocols-layers",
    topic: "Paper 1 · 3.2b Protocols & TCP/IP Layers",
    phrases: ["tcp ip", "4 layer", "network layers", "benefits of layering", "what is a protocol", "pop vs imap"],
    keywords: ["protocol", "protocols", "http", "https", "ftp", "pop", "imap", "smtp", "tcp", "udp", "layer", "layers", "packet"],
    text:
      "A **protocol** is a set of rules governing how devices communicate over a network.\n\n" +
      "**Key Protocols:**\n" +
      "• **HTTP / HTTPS:** Requests/transfers web pages (`HTTPS` encrypts data with TLS/SSL).\n" +
      "• **FTP:** Transfers files between client and server.\n" +
      "• **SMTP:** *Sends* emails between mail servers.\n" +
      "• **POP:** *Downloads* email and deletes it from the server (one device).\n" +
      "• **IMAP:** *Syncs* emails on the server across multiple devices.\n" +
      "• **TCP:** Splits data into numbered packets, checks errors, and retransmits lost packets (reliable).\n" +
      "• **IP:** Addresses and routes packets across networks.\n\n" +
      "**TCP/IP 4-Layer Model:**\n" +
      "1. **Application Layer** (HTTP, FTP, SMTP, IMAP)\n" +
      "2. **Transport Layer** (TCP, UDP — packet splitting/ordering)\n" +
      "3. **Internet / Network Layer** (IP — addressing & routing)\n" +
      "4. **Link Layer** (Ethernet, Wi-Fi — physical hardware & MAC)\n\n" +
      "**Why use Layers?** Breaks a complex system into manageable self-contained parts; hardware/software in one layer can be swapped without breaking others; encourages standardisation.",
    link: { label: "CSNewbs: Protocols & Layers (3.2b)", url: `${CS}/gcse-ocr-3-2b-protocolslayers` },
  },

  /* ── Paper 1 · 4.1–4.2 Network Security ──────────────── */
  {
    id: "security-threats",
    topic: "Paper 1 · 4.1 Network Security Threats",
    phrases: ["sql injection", "social engineering", "brute force", "denial of service", "types of malware"],
    keywords: ["malware", "virus", "worm", "trojan", "ransomware", "spyware", "phishing", "pharming", "ddos", "dos", "injection", "interception", "mitm", "threats"],
    text:
      "**Malware:**\n" +
      "• **Virus:** Attaches to a host file and spreads when run.\n" +
      "• **Worm:** Self-replicates across networks without a host file.\n" +
      "• **Trojan:** Disguises itself as legitimate software.\n" +
      "• **Ransomware:** Encrypts user files and demands payment for the key.\n" +
      "• **Spyware:** Secretly logs keystrokes/activity.\n\n" +
      "**Human & Network Attacks:**\n" +
      "• **Social Engineering / Phishing:** Manipulating people via fake emails/messages/pretexting to hand over passwords.\n" +
      "• **Brute Force:** Automated trial-and-error guessing of every password combination.\n" +
      "• **DoS / DDoS:** Flooding a server with traffic (DDoS uses a botnet of infected devices) so real users are locked out.\n" +
      "• **Data Interception:** Sniffing unencrypted network packets (protected by HTTPS/encryption).\n" +
      "• **SQL Injection:** Typing malicious SQL into an unvalidated input box to read/alter/delete a database.",
    link: { label: "CSNewbs: Network Threats (4.1)", url: `${CS}/gcse-ocr-4-1-securitythreats` },
  },
  {
    id: "preventing-vulnerabilities",
    topic: "Paper 1 · 4.2 Preventing Vulnerabilities",
    phrases: ["preventing vulnerabilities", "penetration testing", "what is a firewall", "user access levels"],
    keywords: ["firewall", "penetration", "pentest", "antivirus", "encryption", "biometrics", "2fa", "vulnerabilities", "policy", "patching"],
    text:
      "**Key Network Defences (always link each to the threat it stops):**\n" +
      "• **Penetration Testing:** Ethical hackers simulate attacks to find weaknesses (*Black-box* = no insider info; *White-box* = full knowledge of system).\n" +
      "• **Anti-malware:** Scans files, detects known signatures/behaviour, quarantines or removes malware.\n" +
      "• **Firewall:** Inspects incoming/outgoing traffic against security rules and blocks unauthorised ports/IPs.\n" +
      "• **User Access Levels:** Limits accounts to only the files/permissions they need (reduces insider damage or compromised-account impact).\n" +
      "• **Passwords, 2FA & Biometrics:** Stops brute force and credential theft.\n" +
      "• **Encryption:** Scrambles data with a key so intercepted packets/stolen drives are unreadable.\n" +
      "• **Network Policies & Updates:** Regular patching closes security holes; staff training reduces phishing.",
    link: { label: "CSNewbs: Preventing Vulnerabilities (4.2)", url: `${CS}/gcse-ocr-4-2-preventingvulnerabilities` },
  },

  /* ── Paper 1 · 5.1–5.2 Systems Software ──────────────── */
  {
    id: "operating-systems",
    topic: "Paper 1 · 5.1 Operating Systems",
    phrases: ["operating system", "operating systems", "device driver", "device drivers", "functions of an os"],
    keywords: ["os", "operating", "multitasking", "driver", "drivers", "gui", "cli", "peripheral", "peripherals"],
    text:
      "The **Operating System (OS)** manages the hardware and lets applications run. Its 5 core functions on CSNewbs / OCR are:\n" +
      "1. **User Interface:** GUI (WIMP — windows, icons, menus, pointers), CLI (text commands, lightweight for admins), Menu-driven, or Natural Language.\n" +
      "2. **Memory Management & Multitasking:** Allocates RAM to open apps, isolates processes, handles virtual memory, and rapidly switches CPU time between tasks.\n" +
      "3. **Peripheral Management & Drivers:** Uses **device drivers** (translator software for each hardware device) to control printers, keyboards, monitors.\n" +
      "4. **User Management:** Logins, passwords, access rights/permissions.\n" +
      "5. **File Management:** Naming, organising into folders, moving, copying, deleting, and tracking storage locations.",
    link: { label: "CSNewbs: Operating Systems (5.1)", url: `${CS}/gcse-ocr-5-1-operatingsystems` },
  },
  {
    id: "utility-software",
    topic: "Paper 1 · 5.2 Utility Software",
    phrases: ["utility software", "defragmentation", "full vs incremental backup", "disk defragmentation"],
    keywords: ["utility", "utilities", "defragmentation", "defrag", "backup", "incremental", "fragmented"],
    text:
      "**Utility software** maintains, secures, and optimises the computer:\n\n" +
      "• **Encryption Software:** Scrambles files with a key so unauthorised users cannot read them.\n" +
      "• **Defragmentation:** Over time, files on a magnetic **HDD** get split across scattered sectors. Defragmentation reorganises files into contiguous (adjacent) blocks and groups free space together → faster read/write times. *Not needed on SSDs* (no moving read/write head, and extra writes wear flash cells).\n" +
      "• **Data Compression:** Shrinks files to save storage or transfer faster.\n" +
      "• **Backup Software:** **Full backup** copies everything (slow to run, fast to restore); **Incremental backup** copies only changes since the last backup (fast to run, slower to restore).",
    link: { label: "CSNewbs: Utility Software (5.2)", url: `${CS}/gcse-ocr-5-2-utilitysoftware` },
  },

  /* ── Paper 1 · 6.1 Impacts & Legislation ─────────────── */
  {
    id: "impacts-of-tech",
    topic: "Paper 1 · 6.1a Ethical, Legal, Cultural & Environmental Impacts",
    phrases: ["impacts of technology", "ethical issues", "environmental issues", "digital divide", "cultural issues"],
    keywords: ["ethical", "environmental", "cultural", "privacy", "divide", "ewaste", "e-waste", "automation", "surveillance"],
    text:
      "When evaluating any new technology, consider these 5 OCR lenses:\n" +
      "• **Ethical:** Fairness, bias in AI/algorithms, job replacement via automation, addictive design, censorship.\n" +
      "• **Legal:** Ownership, crime, and data protection laws (DPA/GDPR, CMA, Copyright).\n" +
      "• **Cultural:** How society changes — remote work, online socialising, **digital divide** (unequal access due to income, age, or rural broadband), global reach.\n" +
      "• **Environmental:** High electricity use by data centres/AI, mining rare earth metals, and toxic **e-waste** when devices are binned rather than recycled/repaired.\n" +
      "• **Privacy:** Tracking, data collection, CCTV/biometrics, risk of data breaches.",
    tip: "Need the full essay template? Ask me: 'How do I structure an 8 marker?'",
    link: { label: "CSNewbs: Impacts of Technology (6.1a)", url: `${CS}/gcse-ocr-6-1a-impactsoftechnology` },
  },
  {
    id: "legislation",
    topic: "Paper 1 · 6.1b UK Legislation & Software Licences",
    phrases: ["data protection act", "computer misuse act", "copyright law", "open source vs proprietary", "software licence"],
    keywords: ["legislation", "law", "laws", "gdpr", "dpa", "misuse", "copyright", "foia", "proprietary", "open", "source", "licence", "license"],
    text:
      "**Four Key UK Laws:**\n" +
      "• **Data Protection Act 2018 (UK GDPR):** Personal data must be processed fairly/lawfully, only for a stated purpose, kept accurate, kept no longer than needed, and stored securely. Users have the right to see/correct/erase their data.\n" +
      "• **Computer Misuse Act 1990:** Makes 3 things illegal: (1) unauthorised access to a computer, (2) unauthorised access with intent to commit further offences, (3) unauthorised modification of data/programs (e.g. spreading malware).\n" +
      "• **Copyright, Designs and Patents Act 1988:** Protects original software, code, music, and media from illegal copying/distribution.\n" +
      "• **Freedom of Information Act 2000:** Lets the public request non-personal information from public bodies (councils, NHS, schools).\n\n" +
      "**Software Licences:**\n" +
      "• **Open Source:** Source code is public, free to modify/redistribute (community fixes bugs quickly, no vendor lock-in, but less formal support).\n" +
      "• **Proprietary:** Closed source, paid licence, dedicated customer support & polished updates — but cannot inspect/edit code.",
    link: { label: "CSNewbs: Legislation (6.1b)", url: `${CS}/gcse-ocr-6-1b-legislation` },
  },

  /* ── Paper 2 · 2.1 Algorithms ────────────────────────── */
  {
    id: "computational-thinking",
    topic: "Paper 2 · 1.1 Computational Thinking",
    phrases: ["computational thinking", "abstraction and decomposition"],
    keywords: ["abstraction", "decomposition", "algorithmic", "computational"],
    text:
      "The 3 pillars of **Computational Thinking**:\n" +
      "• **Abstraction:** Removing unnecessary detail to focus only on the essential parts needed to solve the problem (e.g. a Tube map hides real geography).\n" +
      "• **Decomposition:** Breaking a large, complex problem down into smaller, manageable sub-problems that are easier to solve, code, and test individually (or share across a team).\n" +
      "• **Algorithmic Thinking:** Designing a clear, logical, step-by-step sequence of instructions to solve the problem.",
    link: { label: "CSNewbs: Computational Thinking (1.1)", url: `${CS}/gcse-ocr-1-1-computationalthinking` },
  },
  {
    id: "flowcharts-design",
    topic: "Paper 2 · 1.2 Designing Algorithms & Flowcharts",
    phrases: ["flowchart symbols", "structure diagram", "pseudocode", "reference language"],
    keywords: ["flowchart", "flowcharts", "pseudocode", "diamond", "parallelogram", "structure", "diagram", "algorithm"],
    text:
      "**Standard Flowchart Symbols (learn every shape):**\n" +
      "• **Oval / Rounded Rectangle (Terminator):** `Start` / `Stop`\n" +
      "• **Parallelogram:** `Input` / `Output`\n" +
      "• **Rectangle:** `Process` (calculations, variable assignments)\n" +
      "• **Diamond:** `Decision` (Yes/No or True/False question with two labelled branches)\n" +
      "• **Rectangle with side vertical lines:** `Subprogram` (function/procedure call)\n" +
      "• **Arrows:** Flow of control\n\n" +
      "**Structure Diagrams** show top-down decomposition visually in a hierarchy tree.",
    link: { label: "CSNewbs: Designing Algorithms (1.2)", url: `${CS}/gcse-ocr-1-2-designingalgorithms` },
  },
  {
    id: "searching-algorithms",
    topic: "Paper 2 · 1.3 Searching Algorithms (Linear vs Binary)",
    phrases: ["linear search", "binary search", "searching algorithms"],
    keywords: ["linear", "search", "searching", "midpoint", "sorted", "unsorted"],
    text:
      "**Linear Search:**\n" +
      "• Checks every item one by one from the start until the target is found or the end is reached.\n" +
      "• Works on **unsorted** or sorted lists; simple to write; slow on huge lists.\n\n" +
      "**Binary Search (list MUST be sorted!):**\n" +
      "1. Find the **middle** item.\n" +
      "2. If it equals the target → found!\n" +
      "3. If target is smaller → discard the middle & right half; if larger → discard the middle & left half.\n" +
      "4. Repeat until found or the sublist is empty.\n" +
      "• Much faster than linear search on large datasets because it halves the search space every step.",
    code:
      "# Binary search in Python\n" +
      "def binary_search(items, target):\n" +
      "    low, high = 0, len(items) - 1\n" +
      "    while low <= high:\n" +
      "        mid = (low + high) // 2\n" +
      "        if items[mid] == target:\n" +
      "            return mid\n" +
      "        elif items[mid] < target:\n" +
      "            low = mid + 1\n" +
      "        else:\n" +
      "            high = mid - 1\n" +
      "    return -1",
    tip: "Exam rule: if asked 'show the steps of a binary search on [list]', explicitly state which item is the midpoint, compare it, and state which half you discard each step!",
    link: { label: "CSNewbs: Searching & Sorting (1.3)", url: `${CS}/gcse-ocr-1-3-searchingsorting` },
  },
  {
    id: "sorting-algorithms",
    topic: "Paper 2 · 1.3 Sorting Algorithms (Bubble, Merge, Insertion)",
    phrases: ["bubble sort", "merge sort", "insertion sort", "sorting algorithms"],
    keywords: ["bubble", "merge", "insertion", "sort", "sorting", "pass", "swaps"],
    text:
      "The 3 OCR sorting algorithms:\n\n" +
      "• **Bubble Sort:** Compares adjacent pairs and swaps if in the wrong order. Repeats full passes until a pass makes **zero swaps**. Simple, uses almost no extra memory, but very slow on large lists.\n" +
      "• **Merge Sort (Divide & Conquer):** Repeatedly splits the list in half until each sublist has 1 item, then **merges** pairs in order. Consistently fast on large lists, but uses extra memory for sublists.\n" +
      "• **Insertion Sort:** Takes one item at a time from the unsorted side and inserts it into its correct position in the sorted left side. Fast on small or **nearly sorted** lists and uses minimal memory.",
    code:
      "# Bubble sort in Python\n" +
      "nums = [5, 2, 8, 1]\n" +
      "swapped = True\n" +
      "while swapped:\n" +
      "    swapped = False\n" +
      "    for i in range(len(nums) - 1):\n" +
      "        if nums[i] > nums[i + 1]:\n" +
      "            nums[i], nums[i + 1] = nums[i + 1], nums[i]\n" +
      "            swapped = True",
    tip: "When showing a Merge Sort on paper, draw BOTH the splitting tree down to single elements AND the merging steps back up.",
    link: { label: "CSNewbs: Searching & Sorting (1.3)", url: `${CS}/gcse-ocr-1-3-searchingsorting` },
  },

  /* ── Paper 2 · 2.2 Programming & Data ────────────────── */
  {
    id: "programming-fundamentals",
    topic: "Paper 2 · 2.1 Programming Fundamentals & Operators",
    phrases: ["programming fundamentals", "variable vs constant", "mod and div", "for vs while", "control structures"],
    keywords: ["variable", "constant", "sequence", "selection", "iteration", "mod", "div", "operator", "operators"],
    text:
      "• **Variable vs Constant:** A variable's value can change while the program runs; a constant's value is fixed (easier to maintain, prevents accidental changes).\n" +
      "• **3 Control Constructs:** **Sequence** (line by line), **Selection** (`if / elif / else` or `switch / case`), **Iteration** (`for` = count-controlled; `while` / `do-until` = condition-controlled).\n" +
      "• **Special OCR Arithmetic Operators:** `MOD` (or `%` in Python) = remainder (`10 MOD 3 = 1`); `DIV` (or `//` in Python) = integer division (`10 DIV 3 = 3`); `^` (or `**` in Python) = exponent.",
    code:
      "# Condition-controlled vs Count-controlled\n" +
      "for i in range(5):        # runs 5 times (0..4)\n" +
      "    print(i)\n\n" +
      "guess = ''\n" +
      "while guess != 'xenon':   # runs until condition is False\n" +
      "    guess = input('Password: ')",
    link: { label: "CSNewbs: Programming Fundamentals (2.1)", url: `${CS}/gcse-ocr-2-1-programmingfundamentals` },
  },
  {
    id: "data-types-casting",
    topic: "Paper 2 · 2.2 Data Types & Casting",
    phrases: ["data types", "what is casting", "type casting", "integer vs float"],
    keywords: ["integer", "real", "float", "boolean", "character", "char", "casting", "int", "str"],
    text:
      "**5 Core Data Types:**\n" +
      "• **Integer:** Whole number (`42`, `-7`)\n" +
      "• **Real / Float:** Decimal number (`3.14`, `0.5`)\n" +
      "• **Boolean:** `True` or `False` (1 bit conceptually)\n" +
      "• **Character:** Single symbol (`'A'`, `'?'`)\n" +
      "• **String:** Sequence of characters (`\"Xenon\"`, `\"07123\"` — phone numbers stay strings so leading `0` isn't lost!)\n\n" +
      "**Casting:** Converting one data type to another — e.g. `int(input(...))` or `str(score)`.",
    link: { label: "CSNewbs: Data Types (2.2)", url: `${CS}/gcse-ocr-2-2-datatypes` },
  },
  {
    id: "sql-databases",
    topic: "Paper 2 · 2.3 SQL Queries",
    phrases: ["sql query", "select from where", "wildcard in sql"],
    keywords: ["sql", "database", "select", "from", "where", "like", "wildcard"],
    text:
      "OCR Paper 2 tests reading and writing simple **SQL** queries:\n" +
      "• `SELECT` — which fields (columns) to display (`*` means all columns)\n" +
      "• `FROM` — which table to search\n" +
      "• `WHERE` — filter condition (`=`, `>`, `<`, `AND`, `OR`, `LIKE`)\n" +
      "• **Wildcards:** `%` (or `*` in some older OCR papers) matches any number of characters — e.g. `WHERE Name LIKE 'A%'`.",
    code:
      "SELECT Title, Score\n" +
      "FROM Results\n" +
      "WHERE Grade >= 8 AND Subject = 'CS'",
    link: { label: "CSNewbs: Additional Programming Techniques (2.3)", url: `${CS}/gcse-ocr-2-3-additionaltechniques` },
  },
  {
    id: "subprograms-scope",
    topic: "Paper 2 · 2.3 Subprograms (Functions, Procedures & Scope)",
    phrases: ["function vs procedure", "local vs global", "what is a subprogram"],
    keywords: ["function", "procedure", "subprogram", "parameter", "parameters", "return", "local", "global", "scope", "def"],
    text:
      "• **Function vs Procedure:** A **function** returns a value (`return ...`); a **procedure** runs a task without returning a value.\n" +
      "• **Parameters:** Variables in the subprogram header that receive values (**arguments**) when called.\n" +
      "• **Local vs Global Variables:** Local variables exist only inside that subprogram (safer, avoids naming clashes); global variables exist throughout the whole program.\n" +
      "• **Benefits:** Avoids duplicating code, easier to read/debug/test, reusable across projects.",
    code:
      "def rectangle_area(width, height):  # function\n" +
      "    return width * height\n\n" +
      "def show_banner(title):             # procedure\n" +
      "    print('===', title, '===')",
    link: { label: "CSNewbs: Additional Programming Techniques (2.3)", url: `${CS}/gcse-ocr-2-3-additionaltechniques` },
  },
  {
    id: "arrays-files-strings",
    topic: "Paper 2 · 2.3 Strings, 2D Arrays, Records & File Handling",
    phrases: ["2d array", "file handling", "string manipulation", "record data structure"],
    keywords: ["array", "arrays", "list", "lists", "2d", "record", "slice", "slicing", "substring", "concatenation", "file", "open", "read", "write"],
    text:
      "• **Arrays / Lists:** Store multiple items under one identifier using 0-based indexing. A **2D array** is a grid (`board[row][col]`).\n" +
      "• **Records:** Store related fields of *different* data types together (like a row in a table).\n" +
      "• **String Manipulation:** `len(s)`, `s.upper()`, `s.lower()`, **concatenation** (`\"Hi \" + name`), **slicing** (`s[0:3]`). Note: OCR pseudocode uses `s.substring(start, length)` while Python uses `s[start:stop]`!\n" +
      "• **File Handling:** `open` → `read` / `write` → `close` so data persists after the program ends.",
    code:
      "# 2D list & safe file handling in Python\n" +
      "grid = [[1, 2], [3, 4]]\n" +
      "print(grid[1][0])  # 3\n\n" +
      "with open('scores.txt', 'a') as f:\n" +
      "    f.write('Ada: 95\\n')",
    link: { label: "CSNewbs: Additional Programming Techniques (2.3)", url: `${CS}/gcse-ocr-2-3-additionaltechniques` },
  },

  /* ── Paper 2 · 2.3 Defensive Design & Testing ────────── */
  {
    id: "defensive-design",
    topic: "Paper 2 · 3.1 Defensive Design, Validation & Maintainability",
    phrases: ["defensive design", "validation vs verification", "validation checks", "input sanitisation", "maintainability"],
    keywords: ["defensive", "validation", "verification", "sanitisation", "sanitization", "range", "presence", "format", "length", "maintainability", "comments", "indentation"],
    text:
      "**Defensive design** protects programs against misuse and bad input:\n" +
      "• **Input Sanitisation:** Cleans unwanted spaces/characters (`strip()`) or dangerous symbols before processing.\n" +
      "• **Validation (checks input is sensible):** **Range** check (e.g. 1–100), **Type** check (integer?), **Length** check (≥ 8 chars), **Presence** check (not blank), **Format** check (postcode/date pattern), **Lookup** check.\n" +
      "• **Verification (checks input is accurate):** Double-entry (enter password twice) or visual check.\n" +
      "• **Maintainability:** Clear indentation, comments (`#`), meaningful variable names, and breaking code into subprograms.",
    link: { label: "CSNewbs: Defensive Design (3.1)", url: `${CS}/gcse-ocr-3-1-defensivedesign` },
  },
  {
    id: "testing-errors",
    topic: "Paper 2 · 3.2 Testing & Error Types",
    phrases: ["types of test data", "normal boundary erroneous", "iterative vs terminal", "syntax vs logic error", "final testing"],
    keywords: ["testing", "normal", "boundary", "erroneous", "invalid", "iterative", "terminal", "syntax", "logic", "traceback", "debug", "bug", "error"],
    text:
      "**Testing Types:**\n" +
      "• **Iterative Testing:** Testing modules/sections *during* development as you write them.\n" +
      "• **Final (Terminal) Testing:** Testing the whole finished program against requirements at the end.\n\n" +
      "**Test Data Categories (e.g. valid range 1–10):**\n" +
      "• **Normal:** Typical valid data (`5` → accepted).\n" +
      "• **Boundary:** Exact edges of valid/invalid range (`1`, `10`, `0`, `11`).\n" +
      "• **Invalid:** Right type, outside allowed range (`15` → rejected).\n" +
      "• **Erroneous:** Wrong data type completely (`\"hello\"` → rejected).\n\n" +
      "**Error Types:** **Syntax error** breaks language grammar so code won't run; **Logic error** runs without crashing but gives the wrong answer; **Runtime error** crashes mid-run (e.g. `ZeroDivisionError`, `IndexError`).",
    link: { label: "CSNewbs: Testing (3.2)", url: `${CS}/gcse-ocr-3-2-testing` },
  },

  /* ── Paper 2 · 2.4–2.5 Logic, Translators & IDEs ─────── */
  {
    id: "boolean-logic",
    topic: "Paper 2 · 4.1 Boolean Logic & Truth Tables",
    phrases: ["boolean logic", "logic gates", "truth table", "and or not"],
    keywords: ["boolean", "gate", "gates", "truth", "table", "not", "circuit"],
    text:
      "**Three Core Logic Gates:**\n" +
      "• **AND (`A ∧ B`):** Outputs `1` **only** when BOTH inputs are `1`.\n" +
      "• **OR (`A ∨ B`):** Outputs `1` when **at least one** input is `1` (`0` only if both are `0`).\n" +
      "• **NOT (`¬A`):** Inverts its single input (`1 → 0`, `0 → 1`).\n\n" +
      "**Truth Tables:** For `n` inputs, draw 2ⁿ rows (2 inputs = 4 rows, 3 inputs = 8 rows). Always add intermediate columns for inner gates so you don't drop marks on combined circuits!",
    code:
      "A  B | A AND B | A OR B | NOT A\n" +
      "0  0 |    0    |   0    |   1\n" +
      "0  1 |    0    |   1    |   1\n" +
      "1  0 |    0    |   1    |   0\n" +
      "1  1 |    1    |   1    |   0",
    link: { label: "CSNewbs: Boolean Logic (4.1)", url: `${CS}/gcse-ocr-4-1-booleanlogic` },
  },
  {
    id: "languages-translators",
    topic: "Paper 2 · 5.1 Languages & Translators",
    phrases: ["compiler vs interpreter", "high level vs low level", "machine code", "assembly language", "types of translator"],
    keywords: ["compiler", "interpreter", "assembler", "translator", "translators", "assembly", "high", "low", "executable"],
    text:
      "**High-Level vs Low-Level Languages:**\n" +
      "• **High-Level (Python, C#, Java):** English-like, portable across CPUs, easier to debug; 1 line = many machine instructions.\n" +
      "• **Low-Level (Assembly / Machine Code):** Close to hardware. Machine code is pure binary; Assembly uses short mnemonics (`LDA`, `ADD`, `STA`) — 1-to-1 with machine code, fast and direct hardware access (ideal for embedded/drivers).\n\n" +
      "**Compiler vs Interpreter vs Assembler:**\n" +
      "• **Compiler:** Translates the **entire program** into an executable machine-code file in one go. Lists all syntax errors at the end; fast execution; users don't need source code or compiler.\n" +
      "• **Interpreter:** Translates & runs **one line at a time**. Stops immediately at the first error (great for debugging during development), slower to run, and needs the interpreter installed.\n" +
      "• **Assembler:** Translates assembly language into machine code.",
    link: { label: "CSNewbs: Languages & Translators (5.1)", url: `${CS}/gcse-ocr-5-1-languages` },
  },
  {
    id: "ide-features",
    topic: "Paper 2 · 5.2 IDEs (Integrated Development Environments)",
    phrases: ["ide features", "what is an ide", "integrated development environment"],
    keywords: ["ide", "breakpoint", "breakpoints", "diagnostics", "highlighting", "autocomplete", "debugger", "watch"],
    text:
      "An **IDE** combines the tools a programmer needs into one workspace:\n" +
      "• **Code Editor:** Line numbers, **syntax highlighting**, auto-indentation, auto-complete.\n" +
      "• **Error Diagnostics:** Flags syntax errors with line numbers and helpful messages.\n" +
      "• **Debugger / Run-time Environment:** **Breakpoints** (pause execution on a chosen line), **Step-through** (run 1 line at a time), and **Variable Watch** (inspect live values).\n" +
      "• **Translator:** Built-in compiler/interpreter to run code immediately.",
    link: { label: "CSNewbs: IDEs (5.2)", url: `${CS}/gcse-ocr-5-2-ide` },
  },

  /* ── Python Helpers ──────────────────────────────────── */
  {
    id: "python-loops",
    topic: "Python · Loops (for & while)",
    phrases: ["for loop", "while loop", "range("],
    keywords: ["for", "while", "loop", "loops", "range", "iterate"],
    text:
      "Python has two loops:\n" +
      "• **for loop (count-controlled):** Repeats over a sequence or `range(start, stop, step)`. Note that `range(5)` stops *before* 5 (`0, 1, 2, 3, 4`).\n" +
      "• **while loop (condition-controlled):** Repeats as long as its condition is `True`. Update the loop variable inside so it doesn't loop forever!",
    code:
      "for i in range(1, 6):\n" +
      "    print(i)  # 1, 2, 3, 4, 5\n\n" +
      "total = 0\n" +
      "while total < 10:\n" +
      "    total += int(input('Add number: '))",
  },
  {
    id: "python-dictionaries",
    topic: "Python · Dictionaries",
    phrases: ["key value", "python dictionary"],
    keywords: ["dictionary", "dict", "keys", "values"],
    text:
      "**Dictionaries** store `key: value` pairs using `{}`. Look up items by key rather than numeric index.",
    code:
      "student = {'name': 'Ada', 'score': 91}\n" +
      "student['grade'] = 9\n" +
      "print(student['score'])  # 91",
  },
  {
    id: "python-oop",
    topic: "Python · Classes & Objects",
    phrases: ["class in python", "object oriented"],
    keywords: ["class", "object", "oop", "inheritance", "self", "init"],
    text:
      "A **class** is a blueprint for creating objects. `__init__` sets the initial attributes when an object is created, and methods take `self` as their first parameter.",
    code:
      "class Student:\n" +
      "    def __init__(self, name):\n" +
      "        self.name = name\n\n" +
      "    def greet(self):\n" +
      "        return f'Hi, {self.name}'",
  },
  {
    id: "python-input-output",
    topic: "Python · Input & Output",
    phrases: ["input in python", "python input", "getting user input", "print statement in python"],
    keywords: ["input", "print", "output", "prompt"],
    text:
      "`input()` pauses the program and returns what the user typed as a **string**. Use `print()` to display a result. Convert input before doing numeric calculations.",
    moreText:
      "Treat user input as untrusted text first: convert it to the type you need, then validate its range. `input()` always returns a string, even when the user types digits, so `int()` or `float()` is needed before arithmetic.",
    code:
      "name = input('Name: ')\n" +
      "age = int(input('Age: '))\n" +
      "print(f'{name} will be {age + 1} next year.')",
    tip: "If you get a `TypeError` while combining a number and input, check whether you need to convert the input with `int()` or `float()`.",
  },
  {
    id: "python-variables",
    topic: "Python · Variables",
    phrases: ["python variables", "python variable", "variable in python", "assign a variable in python"],
    keywords: ["assignment", "variable", "variables"],
    text:
      "A **variable** is a named reference to a value. Assign with `=`; Python determines the value's type at runtime, and the same variable can later refer to a value of another type.",
    moreText:
      "Use meaningful names such as `total_score`. Names are case-sensitive, cannot start with a digit, and should not replace Python keywords such as `if` or `for`. `=` assigns; `==` compares.",
    code:
      "student_name = 'Ada'\n" +
      "score = 9\n" +
      "passed = score >= 5\n" +
      "print(f'{student_name}: {passed}')",
    tip: "Choose a data type that fits the value: keep identifiers such as phone numbers as strings if leading zeroes matter.",
  },
  {
    id: "python-conditionals",
    topic: "Python · Selection & Conditions",
    phrases: [
      "python conditionals",
      "if statement in python",
      "if statements",
      "if else in python",
      "python if statement",
      "python elif",
    ],
    keywords: ["conditional", "conditionals", "elif", "branching", "comparison"],
    text:
      "Use `if`, `elif` and `else` to choose which block runs. Python checks conditions from top to bottom and runs the first block whose condition is true. Indentation defines each block.",
    moreText:
      "Conditions evaluate to `True` or `False`. Use `==` to compare values (`=` assigns a value), and combine conditions with `and`, `or` and `not`. Put the most specific conditions first because later `elif` branches are skipped after one branch runs.",
    code:
      "score = int(input('Score: '))\n" +
      "if score >= 80:\n" +
      "    grade = 'Distinction'\n" +
      "elif score >= 50:\n" +
      "    grade = 'Pass'\n" +
      "else:\n" +
      "    grade = 'Retry'",
    tip: "Check boundary values such as 49, 50, 79 and 80 to make sure your conditions do not leave gaps or overlap.",
  },
  {
    id: "python-lists",
    topic: "Python · Lists",
    phrases: ["python list", "python lists", "list in python", "lists in python", "append to a list", "list methods"],
    keywords: ["append", "extend", "pop", "remove", "indexing"],
    text:
      "A **list** stores an ordered collection of values and can be changed after it is created. Indexes start at `0`; use `len(items) - 1` for the final valid index.",
    moreText:
      "Lists are mutable, so methods such as `append()` change the existing list. A `for` loop can visit each item directly; use an index when you need to update a particular position. Accessing an index outside `0` to `len(items) - 1` raises an `IndexError`.",
    code:
      "scores = [7, 5, 9]\n" +
      "scores.append(8)\n" +
      "scores[0] = 10\n" +
      "for score in scores:\n" +
      "    print(score)",
    tip: "Remember the zero-based index: the first item is `items[0]`, not `items[1]`.",
  },
  {
    id: "python-strings",
    topic: "Python · Strings",
    phrases: ["python strings", "string methods in python", "string slicing", "f string"],
    keywords: ["f-string", "substring", "upper", "lower", "replace", "strip"],
    text:
      "A **string** is an immutable sequence of characters. Use indexing and slicing to read parts of it, and methods such as `.lower()`, `.upper()` and `.strip()` to create transformed strings.",
    moreText:
      "A slice `text[start:stop]` includes the start index but excludes the stop index. Strings are immutable, so methods like `.replace()` return a new string rather than changing the original. An f-string inserts values inside `{}`.",
    code:
      "name = '  Ada Lovelace  '.strip()\n" +
      "first_name = name[:3]\n" +
      "print(f'Hello, {first_name}!')",
    tip: "Python slicing stops before the end index: `text[0:3]` contains indexes 0, 1 and 2.",
  },
  {
    id: "python-functions",
    topic: "Python · Functions",
    phrases: ["python function", "python functions", "function in python", "define a function", "return value in python", "return statement in python"],
    keywords: ["def", "parameter", "parameters", "argument", "arguments", "return"],
    text:
      "Define a function with `def`. Parameters are the names in its definition; arguments are the values passed when it is called. Use `return` when the function should send a result back.",
    moreText:
      "A function helps reuse logic and makes a program easier to test. Its local variables exist only while that function runs. `print()` displays something for a person; `return` gives a value back to the code that called the function.",
    code:
      "def calculate_area(width, height):\n" +
      "    return width * height\n\n" +
      "area = calculate_area(4, 3)\n" +
      "print(area)",
    tip: "A function without a `return` statement returns `None`; printing a value is not the same as returning it.",
  },
  {
    id: "python-file-handling",
    topic: "Python · File Handling",
    phrases: ["python file handling", "read a file in python", "read files in python", "write to a file in python", "write files in python", "open a file in python", "open file in python"],
    keywords: ["with open", "readline", "readlines", "write mode", "append mode", "open", "read", "write"],
    text:
      "Use `open()` to access a file. The common modes are `'r'` to read, `'w'` to overwrite or create, and `'a'` to add to the end. A `with` block closes the file automatically.",
    moreText:
      "Choose the mode carefully: `'w'` replaces existing contents, while `'a'` preserves them and adds new data. Read methods return text, so convert values when you need numbers. Use a `with open(...)` block so the file is closed even if an error occurs.",
    code:
      "with open('scores.txt', 'a', encoding='utf-8') as file:\n" +
      "    file.write('Ada,9\\n')\n\n" +
      "with open('scores.txt', 'r', encoding='utf-8') as file:\n" +
      "    for line in file:\n" +
      "        print(line.strip())",
    tip: "Be careful with `'w'`: it clears the file before writing. Use `'a'` when you want to keep existing contents.",
  },
  {
    id: "python-exceptions",
    topic: "Python · Exceptions",
    phrases: ["python exceptions", "try except in python", "handle an error in python", "python error handling"],
    keywords: ["try", "except", "valueerror", "indexerror", "zerodivisionerror"],
    text:
      "A `try`/`except` block lets a program handle a known runtime problem instead of stopping unexpectedly. Catch the specific error you expect and give the user a useful message.",
    moreText:
      "Keep the `try` block small so you do not hide unrelated bugs. For example, converting non-numeric text with `int()` raises `ValueError`; reading an invalid list position raises `IndexError`. An `else` block can run when no exception occurred, and `finally` can run cleanup code.",
    code:
      "try:\n" +
      "    age = int(input('Age: '))\n" +
      "except ValueError:\n" +
      "    print('Enter a whole number.')\n" +
      "else:\n" +
      "    print(f'Age recorded: {age}')",
    tip: "Avoid a bare `except:` when learning to debug: it can catch errors you did not intend to handle and hide the real cause.",
  },

  /* ── App Navigation & Revision ───────────────────────── */
  {
    id: "revision-pastpapers",
    topic: "Study Strategy · Past Papers & Revision",
    phrases: ["how should i revise", "past papers", "mark scheme"],
    keywords: ["revise", "revision", "paper", "papers", "exam", "exams", "study", "flashcards"],
    text:
      "**Best way to prepare for OCR J277:**\n" +
      "1. Use **Theory → Flashcards** for active recall of definitions & formulas.\n" +
      "2. Tackle timed **Past Papers** questions without peeking, then compare against every bullet in the **mark scheme**.\n" +
      "3. Practice **8-markers** using PEEL + scenario links + a justified conclusion.\n" +
      "4. Code algorithms in the **Python Sandbox** and trace them by hand so Paper 2 feels automatic.",
  },
  {
    id: "account-settings",
    topic: "Xenon Code · Account & Saved Work",
    phrases: ["where is my account", "account info", "save python projects", "export project"],
    keywords: ["account", "settings", "password", "username", "email", "export", "download", "sign"],
    text:
      "• **Account details:** Open **Settings** from the sidebar to see your name, `@username`, email, verification status, sign-in method, and sign out.\n" +
      "• **Python projects:** Everything you create in **Python** saves directly to your account and can be downloaded as `.py` files or a `.zip` archive anytime.",
  },
];

const THEORY_TOPIC_BY_ENTRY = {
  "cpu-architecture": "c1-t1",
  "fde-cycle": "c1-t1",
  "cpu-performance": "c1-t1",
  "embedded-systems": "c1-t1",
  "primary-storage": "c1-t2",
  "secondary-storage": "c1-t2",
  "data-units": "c1-t2",
  "number-systems": "c1-t2",
  "binary-addition-shifts": "c1-t2",
  "character-storage": "c1-t2",
  "image-storage": "c1-t2",
  "sound-storage": "c1-t2",
  compression: "c1-t2",
  "network-types": "c1-t3",
  "network-hardware-models": "c1-t3",
  "topologies-media": "c1-t3",
  "protocols-layers": "c1-t3",
  "security-threats": "c1-t4",
  "preventing-vulnerabilities": "c1-t4",
  "operating-systems": "c1-t5",
  "utility-software": "c1-t5",
  "impacts-of-tech": "c1-t6",
  legislation: "c1-t6",
  "computational-thinking": "c2-t1",
  "flowcharts-design": "c2-t1",
  "searching-algorithms": "c2-t1",
  "sorting-algorithms": "c2-t1",
  "programming-fundamentals": "c2-t2",
  "data-types-casting": "c2-t2",
  "sql-databases": "c2-t2",
  "subprograms-scope": "c2-t2",
  "arrays-files-strings": "c2-t2",
  "defensive-design": "c2-t3",
  "testing-errors": "c2-t3",
  "boolean-logic": "c2-t4",
  "languages-translators": "c2-t5",
  "ide-features": "c2-t5",
};

function isFollowUp(text) {
  return /^(?:(?:can|could) you )?(?:please )?(?:(?:tell me )?more(?: details?| information| info)?(?: about (?:that|this|it))?|explain more(?: about (?:that|this|it))?|expand on (?:that|this|it)|go deeper(?: into (?:that|this|it))?|why(?: is that| does that(?: happen)?)?|how so|(?:give|show) me (?:(?:an|another) )?example(?: of (?:that|this|it))?|show me code)$/.test(
    text,
  );
}

function expandPreviousAnswer(entry, prompt) {
  const courseContent = THEORY_CONTENT[THEORY_TOPIC_BY_ENTRY[entry.id]];
  const wantsExample = /\b(example|show|code)\b/.test(prompt);

  if (courseContent) {
    const sections = courseContent.sections
      .map(
        (section) =>
          `**${section.heading}**\n${section.points.map((point) => `• ${point}`).join("\n")}`,
      )
      .join("\n\n");
    return {
      topic: entry.topic,
      text: `${courseContent.overview}\n\n${sections}`,
      code: wantsExample ? entry.code : undefined,
      tip: courseContent.examTip || entry.tip,
      link: entry.link,
    };
  }

  return {
    topic: entry.topic,
    text: entry.moreText || entry.text,
    code: wantsExample ? entry.code : undefined,
    tip: entry.tip,
    link: entry.link,
  };
}

export function answer(prompt, history = []) {
  const raw = String(prompt || "").trim();
  const text = normalizeText(raw);

  if (!text) {
    return { text: "Ask me anything about OCR GCSE Computer Science, 8-markers, or Python." };
  }

  if (isFollowUp(text)) {
    const previous = [...history].reverse().find((message) => message.role === "assistant" && message.topic);
    const entry = previous && KNOWLEDGE.find((item) => item.topic === previous.topic);
    if (entry) return expandPreviousAnswer(entry, text);
  }

  if (/^(hi|hey|hello|yo|sup|hiya)\b/.test(text) || matchTerm(text, "good morning") || matchTerm(text, "good afternoon") || matchTerm(text, "good evening")) {
    return {
      text: "Hey — what are you revising today? Ask me about **8-marker essay structure**, any **CSNewbs Paper 1/Paper 2 topic**, **binary/hex conversions**, or **Python**.",
    };
  }

  if (matchTerm(text, "thank") || matchTerm(text, "thanks") || matchTerm(text, "cheers")) {
    return { text: "Anytime. Ask another question whenever you're ready." };
  }

  if (matchTerm(text, "who are you") || matchTerm(text, "what can you do")) {
    return {
      text: "I'm Xenon, your built-in GCSE Computer Science study assistant. I know the full CSNewbs OCR J277 specification (Paper 1 & Paper 2), **8-marker essay structure**, trace tables, Python syntax, and binary/hex conversions.",
    };
  }

  const conversion = tryNumberConversion(raw);
  if (conversion) return conversion;

  // Score every knowledge entry so specific queries beat broad keywords
  let best = null;
  let bestScore = 0;

  for (const entry of KNOWLEDGE) {
    let score = 0;
    for (const phrase of entry.phrases || []) {
      const cleanPhrase = normalizeText(phrase);
      if (text.includes(cleanPhrase)) score += 12;
    }
    for (const kw of entry.keywords || []) {
      if (matchTerm(text, kw)) score += 4;
    }
    if (score > bestScore) {
      bestScore = score;
      best = entry;
    }
  }

  if (best && bestScore >= 4) {
    return {
      topic: best.topic,
      text: best.text,
      code: best.code,
      tip: best.tip,
      link: best.link,
    };
  }

  return {
    text:
      "I didn't quite catch which topic you mean. Try asking specifically about:\n" +
      "• **Exam skills:** 8-marker essay structure, command words, trace tables\n" +
      "• **Paper 1 (CSNewbs):** FDE cycle, CPU performance, RAM vs ROM vs virtual memory, HDD vs SSD, binary/hex/shifts, images & sound, compression, LAN/WAN, topologies, TCP/IP protocols, cybersecurity, OS & utilities, legislation\n" +
      "• **Paper 2 (CSNewbs):** Abstraction/decomposition, linear & binary search, bubble/merge/insertion sort, SQL, arrays/subprograms, validation & testing, logic gates, compiler vs interpreter, Python",
  };
}
