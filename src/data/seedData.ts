import { SyllabusPreset, WorkspaceState } from '../types/norik';

export const DEMO_USER = {
  id: 'user-demo-engineer',
  name: 'Alex Rivera',
  email: 'alex.rivera@norik.eng',
  role: 'Systems Engineering',
  createdAt: '2026-09-01T09:00:00.000Z',
};

export const INITIAL_WORKSPACE_STATE: WorkspaceState = {
  folders: [
    {
      id: 'folder-cn',
      name: 'Computer Networks',
      code: 'CS-304',
      description: 'Layered protocol stacks, transport reliability, congestion control, and routing algorithms.',
      createdAt: '2026-10-02T09:00:00.000Z',
    },
    {
      id: 'folder-os',
      name: 'Operating Systems',
      code: 'CS-302',
      description: 'Process scheduling, context switching, virtual memory paging, and concurrency synchronization.',
      createdAt: '2026-10-05T11:30:00.000Z',
    },
    {
      id: 'folder-dsa',
      name: 'Data Structures & Algorithms',
      code: 'CS-201',
      description: 'Asymptotic complexity, balanced search trees, dynamic programming, and shortest-path graphs.',
      createdAt: '2026-10-08T14:15:00.000Z',
    },
  ],
  notes: [
    {
      id: 'note-cn-1',
      folderId: 'folder-cn',
      unit: 'Unit 1',
      title: 'OSI 7-Layer Model & Encapsulation',
      isFavorite: true,
      diagram: {
        type: 'osi-layers',
        title: 'OSI 7-Layer Protocol Stack & PDU Encapsulation',
        caption: 'Data descends from Layer 7 to Layer 1 with headers prepended at each boundary; Layer 2 appends both header and FCS trailer.',
      },
      createdAt: '2026-11-18T10:00:00.000Z',
      updatedAt: '2026-12-02T16:40:00.000Z',
      content: `## Architectural Overview

The **Open Systems Interconnection (OSI)** model partitions network communication into seven decoupled abstraction layers. Each layer communicates logically with its peer on the remote host while relying exclusively on the service primitives of the layer immediately beneath it.

- **Upper Layers (5–7)**: Application semantics, TLS encryption/encoding, and session dialogue checkpoints.
- **Transport Layer (4)**: End-to-end segmentation, multiplexing via port numbers, and reliability (TCP vs UDP).
- **Lower Layers (1–3)**: Logical IP routing across autonomous systems, MAC framing, and physical bitstream modulation.

> [!FORMULA]
> End-to-End Delay: d_total = d_proc + d_queue + (L / R) + (D / s)
> Where L = packet size (bits), R = link bandwidth (bps), D = distance (m), s = propagation speed (~2 × 10^8 m/s in fiber).

## Protocol Data Unit (PDU) Encapsulation

As a payload traverses the transmitter stack, each layer wraps the upper PDU with its own control header (and an Ethernet FCS trailer at Layer 2):

\`\`\`ts
interface Frame {
  l2Header: { dstMac: string; srcMac: string; etherType: number };
  l3Packet: {
    srcIp: string;
    dstIp: string;
    ttl: number;
    l4Segment: { srcPort: number; dstPort: number; seq: number; payload: Uint8Array };
  };
  fcsChecksum: number;
}

function calculateOverheadRatio(payloadBytes: number, headerBytes = 54): number {
  const totalBytes = payloadBytes + headerBytes;
  return Number(((headerBytes / totalBytes) * 100).toFixed(2));
}
\`\`\`

> [!NOTE]
> Standard Ethernet MTU is 1500 bytes. Subtracting 20 bytes (IPv4) and 20 bytes (TCP) leaves a Maximum Segment Size (MSS) of 1460 bytes per segment.`,
    },
    {
      id: 'note-cn-2',
      folderId: 'folder-cn',
      unit: 'Unit 2',
      title: 'TCP Congestion Control & AIMD',
      isFavorite: false,
      diagram: {
        type: 'system-pipeline',
        title: 'TCP Packet Pipeline & Feedback Loop',
        caption: 'Sender regulates cwnd based on ACKs, triple duplicate ACKs (Fast Recovery), and retransmission timeouts (RTO).',
      },
      createdAt: '2026-11-20T13:15:00.000Z',
      updatedAt: '2026-12-01T09:20:00.000Z',
      content: `## Congestion Window Dynamics

TCP prevents network collapse by dynamically adjusting the sender-side **Congestion Window (cwnd)** alongside the receiver-advertised **rwnd**. The effective unacknowledged data in flight is bounded by \`min(cwnd, rwnd)\`.

1. **Slow Start**: \`cwnd\` doubles every RTT (exponential growth) until reaching \`ssthresh\`.
2. **Congestion Avoidance**: Linear additive increase of \`+1 MSS\` per RTT.
3. **Fast Retransmit & Recovery**: On 3 duplicate ACKs, halve \`cwnd\` and set \`ssthresh = cwnd / 2\`.
4. **Timeout Reset**: Severe packet loss resets \`cwnd = 1 MSS\` and restarts Slow Start.

> [!FORMULA]
> Bandwidth-Delay Product: BDP = Bandwidth (bps) × RTT (s)
> Steady-State Throughput (Mathis): T ≈ (1.22 × MSS) / (RTT × √p)

## AIMD State Machine Pseudocode

\`\`\`python
def on_ack_received(cwnd: float, ssthresh: float, mss: int) -> float:
    if cwnd < ssthresh:
        # Slow Start: exponential growth per RTT
        return cwnd + mss
    # Congestion Avoidance: additive increase
    return cwnd + (mss * mss) / cwnd

def on_triple_dup_ack(cwnd: float, mss: int) -> tuple[float, float]:
    new_ssthresh = max(cwnd / 2, 2 * mss)
    return new_ssthresh, new_ssthresh
\`\`\``,
    },
    {
      id: 'note-os-1',
      folderId: 'folder-os',
      unit: 'Unit 1',
      title: 'Process Lifecycle & Context Switching',
      isFavorite: true,
      diagram: {
        type: 'os-process-states',
        title: '5-State OS Process State Machine',
        caption: 'Kernel dispatcher transitions processes between Ready, Running, and Waiting queues via timer interrupts and blocking I/O syscalls.',
      },
      createdAt: '2026-11-19T11:00:00.000Z',
      updatedAt: '2026-12-03T11:10:00.000Z',
      content: `## Process Control Block (PCB)

An active program instance is tracked by the kernel through its **Process Control Block (PCB)**. During a context switch, the CPU saves hardware registers, the program counter, and memory-management pointers into the outgoing PCB before loading the next scheduled process.

- **Ready Queue**: Processes residing in main memory waiting for CPU core allocation.
- **Waiting Queue**: Processes blocked on disk I/O, mutex locks, or network sockets.
- **Preemption**: Hardware timer interrupts force user processes back into the kernel scheduler.

> [!FORMULA]
> Turnaround Time: TAT = Completion_Time - Arrival_Time
> Waiting Time: WT = TAT - Burst_Time
> CPU Utilization (n processes, I/O wait p): U = 1 - p^n

## Kernel PCB Representation

\`\`\`c
typedef enum { NEW, READY, RUNNING, WAITING, TERMINATED } proc_state_t;

typedef struct pcb {
    int pid;
    proc_state_t state;
    uint64_t pc;            // Saved Program Counter
    uint64_t registers[16]; // General-purpose register snapshot
    void *page_table_base;  // CR3 register value on x86_64
    int priority;
} pcb_t;
\`\`\`

> [!NOTE]
> Context switching is pure kernel overhead—typically 1–10 microseconds plus indirect TLB and L1/L2 cache invalidation costs.`,
    },
    {
      id: 'note-os-2',
      folderId: 'folder-os',
      unit: 'Unit 2',
      title: 'Virtual Memory, Paging & TLB',
      isFavorite: false,
      diagram: {
        type: 'system-pipeline',
        title: 'Virtual-to-Physical Address Translation Pipeline',
        caption: 'MMU consults the associative TLB cache first; misses trigger a multi-level page table walk or a page fault exception.',
      },
      createdAt: '2026-11-22T15:00:00.000Z',
      updatedAt: '2026-11-30T17:45:00.000Z',
      content: `## Demand Paging & Address Translation

Virtual memory isolates each process in a contiguous logical address space split into fixed-size **pages** (commonly 4 KiB). The Memory Management Unit (MMU) maps virtual page numbers (VPN) to physical frame numbers (PFN) using a **Translation Lookaside Buffer (TLB)** to avoid repeated DRAM lookups.

> [!FORMULA]
> Effective Access Time: EAT = α(t_TLB + t_mem) + (1 - α)(t_TLB + 2·t_mem)
> Where α = TLB hit ratio (typically 0.98–0.995), t_TLB = TLB lookup time, t_mem = RAM access time.

## LRU Page Replacement Simulation

\`\`\`ts
function simulateLRU(pages: number[], frameCapacity: number): number {
  const frames = new Map<number, boolean>();
  let pageFaults = 0;

  for (const page of pages) {
    if (frames.has(page)) {
      frames.delete(page);
      frames.set(page, true);
    } else {
      pageFaults++;
      if (frames.size === frameCapacity) {
        const lruKey = frames.keys().next().value;
        if (lruKey !== undefined) frames.delete(lruKey);
      }
      frames.set(page, true);
    }
  }
  return pageFaults;
}
\`\`\``,
    },
    {
      id: 'note-dsa-1',
      folderId: 'folder-dsa',
      unit: 'Unit 1',
      title: 'Balanced Trees: AVL & Rotations',
      isFavorite: true,
      diagram: {
        type: 'dsa-tree',
        title: 'Height-Balanced AVL Binary Search Tree',
        caption: 'Every node maintains Balance Factor BF = height(left) - height(right) ∈ {-1, 0, +1}, guaranteeing O(log n) worst-case lookup.',
      },
      createdAt: '2026-11-21T08:45:00.000Z',
      updatedAt: '2026-12-03T14:25:00.000Z',
      content: `## Strict Height Balancing

An **AVL Tree** enforces a strict height invariant at every node: the heights of left and right subtrees may differ by at most 1. Whenever an insertion or deletion violates \`|BF| <= 1\`, one of four rotation sequences (LL, RR, LR, RL) restores logarithmic depth in **O(1)** pointer reassignments.

- **LL Imbalance**: Single Right Rotation.
- **RR Imbalance**: Single Left Rotation.
- **LR / RL Imbalance**: Double rotation (child rotation followed by parent rotation).

> [!FORMULA]
> Strict Height Bound: h < 1.44 · log₂(n + 2) - 0.328
> Master Theorem: T(n) = a·T(n/b) + f(n) → Binary Search: a=1, b=2, f(n)=O(1) ⇒ Θ(log n)

## Right Rotation Implementation

\`\`\`ts
interface AVLNode {
  key: number;
  height: number;
  left: AVLNode | null;
  right: AVLNode | null;
}

function rotateRight(y: AVLNode): AVLNode {
  const x = y.left!;
  const T2 = x.right;

  x.right = y;
  y.left = T2;

  y.height = 1 + Math.max(y.left?.height ?? 0, y.right?.height ?? 0);
  x.height = 1 + Math.max(x.left?.height ?? 0, x.right?.height ?? 0);
  return x;
}
\`\`\`

> [!NOTE]
> Prefer AVL trees for read-heavy workloads requiring minimal lookup height; prefer Red-Black trees when frequent insertions/deletions need fewer rotations.`,
    },
    {
      id: 'note-dsa-2',
      folderId: 'folder-dsa',
      unit: 'Unit 2',
      title: 'Dynamic Programming & Recurrences',
      isFavorite: false,
      diagram: {
        type: 'neural-network',
        title: 'Layered State Transition DAG (Bottom-Up DP)',
        caption: 'Overlapping subproblems form a directed acyclic dependency graph evaluated layer by layer from base states to the optimal solution.',
      },
      createdAt: '2026-11-25T16:20:00.000Z',
      updatedAt: '2026-12-01T18:05:00.000Z',
      content: `## Optimal Substructure & Overlapping Subproblems

Dynamic Programming solves combinatorial optimization problems by caching subproblem results in a table rather than recomputing exponential recursion trees.

1. **Define State**: Identify the minimal tuple of parameters that uniquely characterizes a subproblem.
2. **State Transition**: Express \`dp[i][w]\` in terms of smaller already-solved states.
3. **Space Compression**: When row \`i\` depends only on row \`i - 1\`, reduce memory from \`O(N · W)\` to \`O(W)\`.

> [!FORMULA]
> 0/1 Knapsack Recurrence: dp[i][w] = max(dp[i-1][w], val[i] + dp[i-1][w - wt[i]])
> Time Complexity: O(N · W) pseudo-polynomial | Space: O(W) optimized

## Space-Optimized 0/1 Knapsack

\`\`\`ts
function knapsack01(weights: number[], values: number[], capacity: number): number {
  const dp = new Array<number>(capacity + 1).fill(0);
  for (let i = 0; i < weights.length; i++) {
    for (let w = capacity; w >= weights[i]; w--) {
      dp[w] = Math.max(dp[w], values[i] + dp[w - weights[i]]);
    }
  }
  return dp[capacity];
}
\`\`\``,
    },
  ],
  flashcards: [
    {
      id: 'fc-cn-1',
      folderId: 'folder-cn',
      noteId: 'note-cn-1',
      front: 'Which OSI layer appends both a header and a Frame Check Sequence (FCS) trailer?',
      back: 'Layer 2 (Data Link Layer) encapsulates network packets into frames with MAC addresses and a CRC/FCS error-detection trailer.',
      formula: 'Frame = [L2 Header | L3 Packet | FCS Trailer]',
      mastered: true,
      createdAt: '2026-11-20T10:00:00.000Z',
    },
    {
      id: 'fc-cn-2',
      folderId: 'folder-cn',
      noteId: 'note-cn-2',
      front: 'How does TCP AIMD respond to 3 duplicate ACKs versus a Retransmission Timeout (RTO)?',
      back: 'On 3 duplicate ACKs (Fast Recovery), cwnd is halved. On an RTO timeout, ssthresh is set to cwnd/2 and cwnd drops all the way back to 1 MSS.',
      formula: 'Fast Recovery: cwnd ← cwnd / 2 | RTO: cwnd ← 1 MSS',
      mastered: true,
      createdAt: '2026-11-20T10:05:00.000Z',
    },
    {
      id: 'fc-cn-3',
      folderId: 'folder-cn',
      noteId: 'note-cn-2',
      front: 'What does the Bandwidth-Delay Product (BDP) quantify on a TCP link?',
      back: 'The maximum number of bits that can be "in flight" unacknowledged on the wire to keep the network pipe 100% utilized.',
      formula: 'BDP = Bandwidth (bps) × RTT (seconds)',
      mastered: false,
      createdAt: '2026-11-20T10:10:00.000Z',
    },
    {
      id: 'fc-os-1',
      folderId: 'folder-os',
      noteId: 'note-os-1',
      front: 'What triggers a process transition from Running to Waiting vs Running to Ready?',
      back: 'Running → Waiting happens when the process issues a blocking I/O or lock syscall. Running → Ready happens via preemption (timer interrupt expired).',
      mastered: true,
      createdAt: '2026-11-21T11:00:00.000Z',
    },
    {
      id: 'fc-os-2',
      folderId: 'folder-os',
      noteId: 'note-os-2',
      front: 'What is the Effective Access Time (EAT) formula with a TLB hit ratio α?',
      back: 'A TLB hit requires 1 TLB lookup + 1 RAM access; a TLB miss requires 1 TLB lookup + 2 RAM accesses (page table walk + actual data).',
      formula: 'EAT = α(t_TLB + t_mem) + (1 - α)(t_TLB + 2·t_mem)',
      mastered: false,
      createdAt: '2026-11-21T11:05:00.000Z',
    },
    {
      id: 'fc-os-3',
      folderId: 'folder-os',
      noteId: 'note-os-1',
      front: 'Why does frequent context switching degrade throughput even if the kernel code is fast?',
      back: 'Switching address spaces flushes or invalidates TLB entries and pollutes CPU L1/L2 caches, causing cold-cache memory stalls for the newly scheduled process.',
      mastered: false,
      createdAt: '2026-11-21T11:10:00.000Z',
    },
    {
      id: 'fc-dsa-1',
      folderId: 'folder-dsa',
      noteId: 'note-dsa-1',
      front: 'What is the invariant condition for every node in a valid AVL tree?',
      back: 'The balance factor (height of left subtree minus height of right subtree) must always belong to {-1, 0, +1}.',
      formula: '|height(left) - height(right)| ≤ 1',
      mastered: true,
      createdAt: '2026-11-22T09:00:00.000Z',
    },
    {
      id: 'fc-dsa-2',
      folderId: 'folder-dsa',
      noteId: 'note-dsa-2',
      front: 'Why must the inner capacity loop iterate backwards in 1D space-optimized 0/1 Knapsack?',
      back: 'Iterating from capacity down to weights[i] ensures dp[w - weights[i]] still holds values from the previous row (i-1), preventing reusing the same item twice.',
      formula: 'for w = W down to wt[i]: dp[w] = max(dp[w], val[i] + dp[w - wt[i]])',
      mastered: false,
      createdAt: '2026-11-22T09:05:00.000Z',
    },
  ],
  quizzes: [
    {
      id: 'q-cn-1',
      folderId: 'folder-cn',
      question: 'A 100 Mbps link has a round-trip time (RTT) of 40 ms. What is its Bandwidth-Delay Product (BDP) in kilobytes?',
      options: ['250 KB', '500 KB', '400 KB', '1,000 KB'],
      correctIndex: 1,
      explanation: 'BDP = 100 × 10^6 bps × 0.04 s = 4,000,000 bits = 500,000 bytes (500 KB).',
    },
    {
      id: 'q-cn-2',
      folderId: 'folder-cn',
      question: 'During TCP Congestion Avoidance, how quickly does the congestion window (cwnd) grow assuming no packet loss?',
      options: [
        'Doubles every RTT',
        'Increases by roughly 1 MSS per RTT',
        'Increases by 1 MSS per acknowledged byte',
        'Remains fixed at ssthresh',
      ],
      correctIndex: 1,
      explanation: 'Once cwnd reaches ssthresh, TCP enters Congestion Avoidance (additive increase) and increments cwnd by approximately 1 MSS per full RTT.',
    },
    {
      id: 'q-cn-3',
      folderId: 'folder-cn',
      question: 'Which PDU name corresponds strictly to OSI Layer 3 (Network Layer)?',
      options: ['Segment', 'Frame', 'Packet', 'Bitstream'],
      correctIndex: 2,
      explanation: 'Layer 4 produces Segments/Datagrams, Layer 3 produces Packets, Layer 2 produces Frames, and Layer 1 transmits Bits.',
    },
    {
      id: 'q-os-1',
      folderId: 'folder-os',
      question: 'A system has a TLB lookup time of 10 ns, main memory access time of 100 ns, and a 90% TLB hit rate. What is the Effective Access Time (EAT)?',
      options: ['110 ns', '120 ns', '130 ns', '190 ns'],
      correctIndex: 1,
      explanation: 'EAT = 0.90 × (10 + 100) + 0.10 × (10 + 200) = 99 + 21 = 120 ns.',
    },
    {
      id: 'q-os-2',
      folderId: 'folder-os',
      question: 'Which transition in the 5-state process lifecycle is impossible under standard OS kernels?',
      options: [
        'Running → Ready',
        'Waiting → Ready',
        'Waiting → Running',
        'Running → Waiting',
      ],
      correctIndex: 2,
      explanation: 'When an I/O event completes, a Waiting process always moves to the Ready queue first; only the CPU scheduler can dispatch Ready → Running.',
    },
    {
      id: 'q-os-3',
      folderId: 'folder-os',
      question: 'Which hardware register holds the base physical address of the active process page table on x86_64?',
      options: ['RSP', 'CR3', 'RIP', 'EFLAGS'],
      correctIndex: 1,
      explanation: 'Control Register CR3 stores the physical base pointer of the top-level page table (PML4) and is swapped during process context switches.',
    },
    {
      id: 'q-dsa-1',
      folderId: 'folder-dsa',
      question: 'An AVL node has Balance Factor +2 and its left child has Balance Factor -1. Which rotation sequence restores balance?',
      options: [
        'Single Right Rotation (LL)',
        'Single Left Rotation (RR)',
        'Left Rotation on left child, then Right Rotation on node (LR)',
        'Right Rotation on right child, then Left Rotation on node (RL)',
      ],
      correctIndex: 2,
      explanation: 'A left-heavy parent (+2) with a right-heavy left child (-1) is a Left-Right (LR) zig-zag case requiring a Left rotation on the child followed by a Right rotation on the parent.',
    },
    {
      id: 'q-dsa-2',
      folderId: 'folder-dsa',
      question: 'What is the time complexity of the standard tabulated 0/1 Knapsack algorithm for N items and integer capacity W?',
      options: ['O(N log W)', 'O(N · W)', 'O(2^N)', 'O(N² + W)'],
      correctIndex: 1,
      explanation: 'The DP table evaluates N items across W capacity states in O(1) each, yielding pseudo-polynomial O(N · W) time.',
    },
    {
      id: 'q-dsa-3',
      folderId: 'folder-dsa',
      question: 'Using the Master Theorem for T(n) = 2T(n/2) + n, what is the tight asymptotic complexity?',
      options: ['Θ(n)', 'Θ(n log n)', 'Θ(n²)', 'Θ(log n)'],
      correctIndex: 1,
      explanation: 'Here a = 2, b = 2, so n^(log_b a) = n^1 = f(n). Case 2 of the Master Theorem gives Θ(n log n).',
    },
  ],
  quizAttempts: [
    {
      id: 'attempt-seed-1',
      folderId: 'folder-cn',
      score: 3,
      total: 3,
      percentage: 100,
      completedAt: '2026-11-29T18:10:00.000Z',
    },
    {
      id: 'attempt-seed-2',
      folderId: 'folder-os',
      score: 2,
      total: 3,
      percentage: 67,
      completedAt: '2026-12-01T15:30:00.000Z',
    },
  ],
  chatHistory: [
    {
      id: 'chat-seed-1',
      role: 'assistant',
      content:
        'Hello! I am your Norik Engineering Tutor. Open any note and ask me to summarize key derivations, walk through code complexity, or quiz you with exam-style questions.',
      noteId: null,
      timestamp: '2026-12-02T09:00:00.000Z',
    },
  ],
};

export const SYLLABUS_PRESETS: SyllabusPreset[] = [
  {
    id: 'preset-dbms',
    subjectName: 'Database Management Systems',
    courseCode: 'CS-310',
    syllabusText: `Course: Database Management Systems (CS-310)
Unit 1: Relational Algebra, Normalization & BCNF Decomposition
- Functional dependencies, Armstrong's axioms, lossless join decomposition, 3NF vs BCNF
Unit 2: Storage Engines, B+ Trees & Hash Indexing
- Page layout, slotted pages, B+ tree fanout calculations, clustered vs secondary indexes
Unit 3: Transactions, ACID Properties & MVCC Concurrency Control
- Two-Phase Locking (2PL), Write-Ahead Logging (WAL), ARIES recovery, Snapshot Isolation`,
  },
  {
    id: 'preset-ml',
    subjectName: 'Machine Learning & Neural Networks',
    courseCode: 'CS-412',
    syllabusText: `Course: Machine Learning & Neural Networks (CS-412)
Unit 1: Linear Models, Gradient Descent & Regularization
- Ordinary Least Squares, L1 Lasso vs L2 Ridge, bias-variance tradeoff, cross-validation
Unit 2: Multilayer Perceptrons & Backpropagation
- Chain rule gradients, ReLU/GELU activations, vanishing gradients, Adam optimizer
Unit 3: Transformer Architectures & Self-Attention
- Scaled dot-product attention, multi-head projections, positional encodings, LayerNorm`,
  },
  {
    id: 'preset-coa',
    subjectName: 'Computer Architecture',
    courseCode: 'EE-305',
    syllabusText: `Course: Computer Architecture (EE-305)
Unit 1: RISC-V ISA & 5-Stage Instruction Pipeline
- IF, ID, EX, MEM, WB stages, data hazards, forwarding paths, branch prediction
Unit 2: Cache Hierarchy & Memory Coherency
- Direct-mapped vs set-associative caches, write-back policies, AMAT formula, MESI protocol
Unit 3: Superscalar Execution & Out-of-Order Scheduling
- Tomasulo's algorithm, reorder buffer (ROB), speculative execution, Amdahl's Law`,
  },
];
