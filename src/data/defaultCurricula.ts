import { Subject, Flashcard, MemorySheet } from '../types';

export const DEFAULT_SUBJECTS: Subject[] = [
  {
    id: 'cs-os-302',
    title: 'Operating Systems & Concurrency',
    code: 'CS-302',
    overview: 'Core university principles of process management, CPU scheduling, synchronization primitives, deadlocks, and virtual memory paging.',
    color: 'from-purple-500 to-indigo-600',
    materialContext: `LECTURE NOTES: OPERATING SYSTEMS & CONCURRENCY (CS-302)
Chapter 1: Process Synchronization & Race Conditions
A race condition occurs when multiple processes or threads access and manipulate shared data concurrently, and the final outcome depends on the order in which execution takes place.
The Critical Section Problem requires:
1. Mutual Exclusion: If process P is executing in its critical section, no other processes can execute in their critical sections.
2. Progress: If no process is in its critical section and some wish to enter, selection cannot be postponed indefinitely.
3. Bounded Waiting: A bound must exist on the number of times other processes are allowed to enter their critical sections after a process made a request.

Synchronization Primitives:
- Mutex Locks: Boolean lock used to protect critical regions. Acquire() and release() must be atomic.
- Semaphores: Integer variable S accessed only via two standard atomic operations: wait() (also known as P) and signal() (also known as V).
  Counting semaphores control access to a finite number of resources.
  Binary semaphores take values 0 or 1.
- Deadlock: A situation where every process in a set is waiting for an event that can only be caused by another process in the set.
Four Coffman conditions for deadlock: Mutual Exclusion, Hold and Wait, No Preemption, Circular Wait.`,
    chapters: [
      {
        id: 'chap-os-1',
        chapterNumber: 1,
        title: 'Process Synchronization & Semaphores',
        description: 'Race conditions, critical sections, mutex locks, and counting semaphores.',
        topics: [
          {
            id: 'top-os-101',
            title: 'Critical Section Problem & Race Conditions',
            summary: 'Understanding race conditions, atomic operations, and the 3 criteria (Mutual Exclusion, Progress, Bounded Waiting).',
            estimatedMinutes: 20,
            completed: true,
            masteryScore: 88,
            lastStudied: 'Yesterday',
            isWeak: false,
          },
          {
            id: 'top-os-102',
            title: 'Semaphores (wait and signal operations)',
            summary: 'Counting vs binary semaphores, wait() / signal() atomic semantics, and busy waiting spinlocks.',
            estimatedMinutes: 25,
            completed: false,
            masteryScore: 65,
            lastStudied: '3 days ago',
            isWeak: true,
          },
          {
            id: 'top-os-103',
            title: 'Classical Synchronization Problems',
            summary: 'Producer-Consumer problem, Readers-Writers problem, and Dining Philosophers analysis.',
            estimatedMinutes: 30,
            completed: false,
          },
        ],
      },
      {
        id: 'chap-os-2',
        chapterNumber: 2,
        title: 'Deadlocks & Resource Allocation',
        description: 'Deadlock characterization, Coffman conditions, avoidance with Banker\'s Algorithm, and detection.',
        topics: [
          {
            id: 'top-os-201',
            title: 'Four Conditions for Deadlock',
            summary: 'Mutual exclusion, hold and wait, no preemption, and circular wait condition graph.',
            estimatedMinutes: 20,
            completed: false,
          },
          {
            id: 'top-os-202',
            title: 'Banker\'s Algorithm for Deadlock Avoidance',
            summary: 'Safe state determination, resource-request algorithm, and safety checks with available and allocation matrices.',
            estimatedMinutes: 35,
            completed: false,
          },
        ],
      },
      {
        id: 'chap-os-3',
        chapterNumber: 3,
        title: 'Virtual Memory & Page Replacement',
        description: 'Demand paging, page faults, FIFO, LRU, and Optimal page replacement algorithms.',
        topics: [
          {
            id: 'top-os-301',
            title: 'Demand Paging & Page Fault Handling',
            summary: 'Hardware translation, valid-invalid bit, interrupt handling, and swap space retrieval.',
            estimatedMinutes: 25,
            completed: false,
          },
          {
            id: 'top-os-302',
            title: 'Page Replacement Algorithms (FIFO vs LRU)',
            summary: 'Belady\'s anomaly, least recently used stack implementation, and optimal reference string analysis.',
            estimatedMinutes: 30,
            completed: false,
          },
        ],
      },
    ],
    keyTerminology: [
      { term: 'Race Condition', definition: 'A situation where multiple processes manipulate shared data and the final outcome depends on execution timing.' },
      { term: 'Critical Section', definition: 'A code segment accessing shared resources that must not be accessed concurrently by more than one process.' },
      { term: 'Semaphore', definition: 'A synchronization variable accessed only via atomic wait() and signal() operations.' },
      { term: 'Deadlock', definition: 'A permanent stall where two or more processes are unable to proceed because each is waiting for the other to release resources.' },
    ],
  },
  {
    id: 'cs-dsa-201',
    title: 'Data Structures & Algorithms',
    code: 'CS-201',
    overview: 'Asymptotic analysis, self-balancing binary search trees (AVL/Red-Black), graph traversals (BFS/DFS), Dijkstra, and dynamic programming.',
    color: 'from-blue-500 to-cyan-600',
    materialContext: `LECTURE NOTES: DATA STRUCTURES & ALGORITHMS (CS-201)
Chapter 1: Binary Search Trees & Self-Balancing Trees (AVL)
A Binary Search Tree (BST) maintains the property that for every node X:
- All keys in left subtree(X) < key(X)
- All keys in right subtree(X) > key(X)
Time complexity: Average search O(log n), Worst case degenerate tree O(n).
AVL Trees:
An AVL tree is a self-balancing binary search tree where the difference between heights of left and right subtrees (Balance Factor = Height(Left) - Height(Right)) cannot exceed 1.
Rotations:
- LL Rotation (Right rotation about parent)
- RR Rotation (Left rotation about parent)
- LR Rotation (Left rotate child, right rotate parent)
- RL Rotation (Right rotate child, left rotate parent)
Guarantees O(log n) time complexity for search, insertion, and deletion.`,
    chapters: [
      {
        id: 'chap-dsa-1',
        chapterNumber: 1,
        title: 'Binary Search Trees & AVL Balance',
        description: 'Tree invariants, height calculation, and tree rotations.',
        topics: [
          {
            id: 'top-dsa-101',
            title: 'BST Properties and Inorder Traversal',
            summary: 'Node invariants, recursive search, and why inorder traversal yields sorted keys.',
            estimatedMinutes: 20,
            completed: true,
            masteryScore: 92,
            lastStudied: '4 days ago',
            isWeak: false,
          },
          {
            id: 'top-dsa-102',
            title: 'AVL Tree Rotations (LL, RR, LR, RL)',
            summary: 'Calculating balance factors and executing single or double rotations on rebalancing.',
            estimatedMinutes: 30,
            completed: false,
            masteryScore: 70,
            lastStudied: 'Yesterday',
            isWeak: true,
          },
        ],
      },
      {
        id: 'chap-dsa-2',
        chapterNumber: 2,
        title: 'Graph Algorithms & Shortest Path',
        description: 'Adjacency list/matrix, Breadth-First Search, Depth-First Search, and Dijkstra\'s Greedy Algorithm.',
        topics: [
          {
            id: 'top-dsa-201',
            title: 'BFS and DFS Traversal Analysis',
            summary: 'Queue vs Stack recursion, cycle detection in directed graphs, and time complexity O(V + E).',
            estimatedMinutes: 25,
            completed: false,
          },
          {
            id: 'top-dsa-202',
            title: 'Dijkstra\'s Shortest Path Algorithm',
            summary: 'Greedy edge relaxation, priority queue min-heap implementation, and negative weight limitations.',
            estimatedMinutes: 35,
            completed: false,
          },
        ],
      },
    ],
    keyTerminology: [
      { term: 'Balance Factor', definition: 'Height of the left subtree minus the height of the right subtree in an AVL node (allowed: -1, 0, +1).' },
      { term: 'Edge Relaxation', definition: 'The process of updating shortest distance to a vertex v via vertex u: if d[u] + w(u,v) < d[v], then d[v] = d[u] + w(u,v).' },
    ],
  },
  {
    id: 'cs-ai-401',
    title: 'Artificial Intelligence & Neural Networks',
    code: 'CS-401',
    overview: 'Heuristic search (A*), gradient descent optimization, backpropagation, and Transformer self-attention mechanisms.',
    color: 'from-violet-600 to-purple-700',
    materialContext: `LECTURE NOTES: ARTIFICIAL INTELLIGENCE & NEURAL NETWORKS (CS-401)
Chapter 1: Neural Networks & Backpropagation
An artificial neuron computes: y = activation(w . x + b).
Activation functions: Sigmoid, ReLU (max(0, z)), Leaky ReLU, Softmax for multi-class probability.
Loss Function: Cross-Entropy Loss for classification, Mean Squared Error (MSE) for regression.
Gradient Descent: Updates weights in opposite direction of gradient: w = w - learning_rate * dLoss/dw.
Backpropagation:
Utilizes the multivariable calculus chain rule to compute partial derivatives of loss with respect to all layer weights, propagating errors from output layer backward through hidden layers.`,
    chapters: [
      {
        id: 'chap-ai-1',
        chapterNumber: 1,
        title: 'Perceptrons & Backpropagation Calculus',
        description: 'Single layer perceptrons, activation non-linearities, and chain-rule backprop.',
        topics: [
          {
            id: 'top-ai-101',
            title: 'Activation Functions: Sigmoid vs ReLU',
            summary: 'Vanishing gradient problem in deep layers and how ReLU mitigates saturation.',
            estimatedMinutes: 20,
            completed: false,
          },
          {
            id: 'top-ai-102',
            title: 'Backpropagation using Chain Rule',
            summary: 'Forward pass activations, loss computation, and backward gradient flow through weights.',
            estimatedMinutes: 35,
            completed: false,
          },
        ],
      },
    ],
    keyTerminology: [
      { term: 'Backpropagation', definition: 'An algorithm using the calculus chain rule to efficiently calculate the gradient of the loss function with respect to weights.' },
      { term: 'Vanishing Gradient', definition: 'When gradients become exponentially small in deep networks due to saturation of functions like Sigmoid.' },
    ],
  },
];

export const INITIAL_FLASHCARDS: Flashcard[] = [
  {
    id: 'fc-1',
    front: 'What are the three criteria for solving the Critical Section Problem?',
    back: '1. Mutual Exclusion (only one process in critical section)\n2. Progress (selection cannot be postponed indefinitely)\n3. Bounded Waiting (limit on times others can enter while one is waiting)',
    hint: 'M - P - B',
    romanUrduHook: 'Mera Pehla Bhai: Mutual Exclusion, Progress, Bounded Waiting. Ye teeno zaroori hain!',
    category: 'Definition',
    masteryLevel: 'good',
  },
  {
    id: 'fc-2',
    front: 'What does the wait() / P operation do on a Semaphore?',
    back: 'wait(S) decrements the semaphore value. If the value becomes negative, the executing process is blocked until another process performs a signal() operation.',
    hint: 'Decrements and checks for blocking',
    romanUrduHook: 'Wait ka matlab hai resource mangna: S-- hota hai, agar resources khatam hon toh process queue mein wait karta hai.',
    category: 'Algorithm',
    masteryLevel: 'hard',
  },
  {
    id: 'fc-3',
    front: 'List the 4 Coffman conditions required for a Deadlock to occur.',
    back: '1. Mutual Exclusion\n2. Hold and Wait\n3. No Preemption\n4. Circular Wait',
    hint: '4 conditions must all hold simultaneously',
    romanUrduHook: 'Charon conditions aik sath honi chahiye: Mutual Exclusion, Hold and Wait, No Preemption, Circular Wait.',
    category: 'Exam Trap',
    masteryLevel: 'unseen',
  },
  {
    id: 'fc-4',
    front: 'What is Belady\'s Anomaly in page replacement?',
    back: 'The phenomenon where increasing the number of page frames results in an INCREASE in the number of page faults (occurs in FIFO page replacement).',
    hint: 'More frames = more faults (counter-intuitive!)',
    romanUrduHook: 'Normally frames barhane se faults kam hone chahiye, lekin FIFO mein faults ulta barh jate hain! Isi ko Belady\'s Anomaly kehte hain.',
    category: 'Edge Case',
    masteryLevel: 'unseen',
  },
  {
    id: 'fc-5',
    front: 'What is the Balance Factor in an AVL Tree, and what values are valid?',
    back: 'Balance Factor = Height(Left Subtree) - Height(Right Subtree).\nA valid AVL node must have a balance factor of -1, 0, or +1.',
    hint: 'Height difference formula',
    romanUrduHook: 'BF = Left ki height minus Right ki height. Sirf -1, 0, ya +1 valid hota hai. Agar 2 ya -2 ho jaye toh rotation lagti hai!',
    category: 'Formula',
    masteryLevel: 'good',
  },
];

export const INITIAL_MEMORY_SHEETS: MemorySheet[] = [
  {
    id: 'mem-1',
    title: 'Critical Section Problem & Synchronization Primitives',
    topic: 'Critical Section Problem & Race Conditions',
    subjectTitle: 'Operating Systems & Concurrency',
    definition: 'A critical section is a sequence of instructions where shared resources (memory, files, variables) are accessed and modified concurrently by multiple cooperating threads or processes.',
    keywords: ['Mutual Exclusion', 'Race Condition', 'Atomic Operation', 'Progress', 'Bounded Waiting', 'Spinlock', 'TestAndSet'],
    mainPoints: [
      'Race conditions produce non-deterministic program bugs depending on thread execution interleaving.',
      'A valid software/hardware solution MUST guarantee Mutual Exclusion, Progress, and Bounded Waiting.',
      'Atomic hardware instructions like Compare-And-Swap (CAS) or TestAndSet are used by the kernel to implement low-level spinlocks.',
      'Spinlocks waste CPU cycles during busy-waiting; sleeping locks (Semaphores) context switch the waiting process to sleep.',
    ],
    practicalExample: 'Two university students simultaneously registering for the last seat in "CS-302": if both read available_seats = 1 at the same microsecond and then decrement it, available_seats becomes 0 but both students get registered!',
    likelyExamQuestion: {
      question: 'Define the Critical Section Problem. State and explain the three necessary requirements that any valid solution to this problem must satisfy. (8 Marks)',
      modelAnswer: 'The Critical Section problem addresses how concurrent processes can safely manipulate shared memory without producing data inconsistency.\n\n1. Mutual Exclusion: If Process Pi is executing in its critical section, no other processes can enter their critical sections.\n2. Progress: If no process is executing in its critical section and some processes wish to enter, only those not in their remainder sections can participate in the decision, and selection cannot be postponed indefinitely.\n3. Bounded Waiting: A bound must exist on the number of times other processes are allowed to enter their critical sections after a process has requested entry, preventing indefinite starvation.',
      scoringTips: 'Examiners award 2 marks for the core definition, and 2 marks for each of the 3 requirements with proper starvation/mutual exclusion explanations. Always write the exact terminology!',
    },
    quickRecallHook: 'Yaad rakhein: "M.P.B" - Mutual Exclusion (koi aur na aye), Progress (koi ruka na rahe), Bounded Waiting (kisi ki bari hamesha ke liye na chheen jaye).',
    createdAt: '2026-10-31',
  },
];
