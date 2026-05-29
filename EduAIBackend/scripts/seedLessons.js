// Sample lessons seeder script for MongoDB
// Run: node seeds/sampleLessons.js (after setting MongoDB connection)

const mongoose = require('mongoose');
const Lesson = require('../models/Lesson');

const sampleLessons = [
  // Python Basics
  {
    courseId: "python-basics",
    title: "Introduction to Variables",
    explanation: "Variables are containers for storing data values. In Python, you don't need to declare variable types - they are dynamically typed.",
    codeExample: `# Creating variables
name = "Alice"
age = 25
height = 5.6
is_student = True

print(name)
print(age)`,
    exercise: "Create three variables: your_name, your_age, and your_city. Print all of them.",
    difficulty: "beginner",
    order: 1
  },
  {
    courseId: "python-basics",
    title: "Working with Strings",
    explanation: "Strings are sequences of characters enclosed in quotes. Learn string methods and string formatting.",
    codeExample: `# String operations
message = "Hello Python"
print(message.upper())
print(message.lower())
print(len(message))
print(message.split())`,
    exercise: "Create a string and use at least 3 different string methods on it.",
    difficulty: "beginner",
    order: 2
  },
  {
    courseId: "python-basics",
    title: "Lists and Iteration",
    explanation: "Lists store multiple values. Learn to create, access, and iterate through lists.",
    codeExample: `# Working with lists
fruits = ["apple", "banana", "orange"]
fruits.append("grape")
print(fruits)

for fruit in fruits:
    print(fruit)`,
    exercise: "Create a list of 5 numbers. Use a loop to print each number multiplied by 2.",
    difficulty: "beginner",
    order: 3
  },
  // Python for Cybersecurity
  {
    courseId: "python-cybersecurity",
    title: "Understanding Network Basics",
    explanation: "Learn network fundamentals: IP addresses, ports, and network communication.",
    codeExample: `# Simple port scanner concept
import socket

def is_port_open(host, port):
    try:
        sock = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
        result = sock.connect_ex((host, port))
        return result == 0
    finally:
        sock.close()`,
    exercise: "Write a function that checks if port 80 is open on localhost.",
    difficulty: "intermediate",
    order: 1
  },
  {
    courseId: "python-cybersecurity",
    title: "Password Security and Hashing",
    explanation: "Never store plain passwords. Learn about hashing and secure password storage.",
    codeExample: `import hashlib

# Never do this:
# password = "mypassword"

# Do this instead:
password = "mypassword"
hashed = hashlib.sha256(password.encode()).hexdigest()
print(f"Hashed: {hashed}")`,
    exercise: "Create a function that hashes a password using SHA-256.",
    difficulty: "intermediate",
    order: 2
  },
  // HTML & CSS
  {
    courseId: "html-css",
    title: "HTML Structure and Semantics",
    explanation: "HTML provides structure to web content. Learn semantic HTML and best practices.",
    codeExample: `<!-- Semantic HTML -->
<article>
  <header>
    <h1>Article Title</h1>
    <p>Published by Author</p>
  </header>
  <main>
    <p>Article content...</p>
  </main>
  <footer>
    <p>Article footer</p>
  </footer>
</article>`,
    exercise: "Create a semantic HTML page with header, main, and footer sections.",
    difficulty: "beginner",
    order: 1
  },
  {
    courseId: "html-css",
    title: "CSS Flexbox Layout",
    explanation: "Flexbox makes it easy to design flexible responsive layout structure without using float or positioning.",
    codeExample: `/* Flexbox layout */
.container {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 10px;
}

.item {
  flex: 1;
  padding: 10px;
  background: #5b84ff;
}`,
    exercise: "Create a flex container with 3 equal-width items using CSS.",
    difficulty: "intermediate",
    order: 2
  }
];

async function seedLessons() {
  try {
    console.log('Connecting to MongoDB...');
    // This assumes MONGODB_URI is set in environment
    await mongoose.connect(process.env.MONGODB_URI);
    
    console.log('Clearing existing lessons...');
    await Lesson.deleteMany({});
    
    console.log('Inserting sample lessons...');
    await Lesson.insertMany(sampleLessons);
    
    console.log('✅ Sample lessons inserted successfully!');
    console.log(`Total lessons: ${sampleLessons.length}`);
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding lessons:', error);
    process.exit(1);
  }
}

seedLessons();
