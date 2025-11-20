import prisma from './db/client';

async function seed() {
  console.log('🌱 Seeding database...');

  try {
    // Seed DC Perks
    console.log('Creating DC Perks...');
    const perks = await Promise.all([
      prisma.dcPerk.create({
        data: {
          title: 'Howard Homecoming Weekend 2024',
          type: 'event',
          location: 'Howard University Campus',
          description: 'Join us for the biggest celebration of the year! Homecoming features concerts, football games, step shows, and more. This year\'s theme is "The Renaissance" celebrating Howard\'s legacy and future.',
          dateStart: new Date('2024-10-18'),
          dateEnd: new Date('2024-10-22'),
          tags: ['homecoming', 'event', 'celebration'],
          linkUrl: 'https://howard.edu/homecoming',
        },
      }),
      prisma.dcPerk.create({
        data: {
          title: 'Free Bison Café Coffee Hour',
          type: 'freebie',
          location: 'Blackburn Center',
          description: 'Start your mornings right! Every Tuesday and Thursday, 7-9 AM, get a free coffee or tea at the Bison Café. Show your student ID to claim your beverage.',
          dateStart: new Date(),
          dateEnd: new Date('2024-12-31'),
          tags: ['coffee', 'free', 'morning'],
          linkUrl: null,
        },
      }),
      prisma.dcPerk.create({
        data: {
          title: '50% Off at DC Museums',
          type: 'discount',
          location: 'Various DC Museums',
          description: 'Howard students get 50% off admission at participating DC museums including the Spy Museum, Planet Word, and the National Building Museum. Just show your student ID!',
          dateStart: new Date(),
          dateEnd: new Date('2025-06-30'),
          tags: ['museum', 'discount', 'culture'],
          linkUrl: 'https://washington.org/dc-museums',
        },
      }),
      prisma.dcPerk.create({
        data: {
          title: 'Rooftop Study Party',
          type: 'party',
          location: 'Founders Library Rooftop',
          description: 'End of semester celebration! DJ, snacks, and city views. Relax and celebrate your hard work with fellow Bison. Free entry with student ID.',
          dateStart: new Date('2024-12-10'),
          dateEnd: new Date('2024-12-10'),
          tags: ['party', 'celebration', 'end-of-semester'],
          linkUrl: null,
        },
      }),
      prisma.dcPerk.create({
        data: {
          title: 'Smithsonian Jazz Festival',
          type: 'event',
          location: 'National Mall',
          description: 'Experience world-class jazz performances at the Smithsonian Jazz Festival. Free admission. Perfect opportunity to explore DC culture and music.',
          dateStart: new Date('2024-06-15'),
          dateEnd: new Date('2024-06-18'),
          tags: ['jazz', 'music', 'free', 'smithsonian'],
          linkUrl: 'https://festival.si.edu',
        },
      }),
      prisma.dcPerk.create({
        data: {
          title: 'Student Meal Deal at Ben\'s Chili Bowl',
          type: 'discount',
          location: '1213 U Street NW',
          description: 'Legendary DC spot! Get a half-smoke, fries, and drink combo for just $8 with student ID. Available Monday-Friday 11 AM - 3 PM.',
          dateStart: new Date(),
          dateEnd: new Date('2025-12-31'),
          tags: ['food', 'discount', 'dc-famous'],
          linkUrl: 'https://benschilibowl.com',
        },
      }),
    ]);
    console.log(`✅ Created ${perks.length} DC Perks`);

    // Seed Courses
    console.log('Creating Courses and Lessons...');

    // Java Course
    const javaCourse = await prisma.course.create({
      data: {
        subject: 'Computer Science',
        title: 'Introduction to Java Programming',
        level: 'intro',
        description: 'Learn the fundamentals of Java programming including OOP concepts, data structures, and best practices. Perfect for beginners and those preparing for technical interviews.',
        lessons: {
          create: [
            {
              title: 'Java Basics and Syntax',
              summary: 'Learn Java fundamentals including variables, data types, and basic syntax.',
              content: `# Java Basics and Syntax

## Introduction
Java is a powerful, object-oriented programming language used for building everything from mobile apps to enterprise systems.

## Variables and Data Types
\`\`\`java
int age = 25;
double price = 19.99;
String name = "Howard";
boolean isStudent = true;
\`\`\`

## Control Flow
- if/else statements
- switch statements
- Loops (for, while, do-while)

## Methods
Methods are blocks of code that perform specific tasks and can be reused throughout your program.

\`\`\`java
public int addNumbers(int a, int b) {
    return a + b;
}
\`\`\``,
              resources: [
                { label: 'Official Java Tutorials', url: 'https://docs.oracle.com/javase/tutorial/' },
                { label: 'Java Documentation', url: 'https://docs.oracle.com/en/java/' },
              ],
              order: 0,
            },
            {
              title: 'Object-Oriented Programming in Java',
              summary: 'Master OOP concepts: classes, objects, inheritance, and polymorphism.',
              content: `# Object-Oriented Programming

## Classes and Objects
A class is a blueprint, an object is an instance of that class.

\`\`\`java
public class Student {
    private String name;
    private int id;

    public Student(String name, int id) {
        this.name = name;
        this.id = id;
    }

    public String getName() {
        return name;
    }
}
\`\`\`

## The Four Pillars of OOP
1. **Encapsulation** - Bundle data and methods that operate on that data
2. **Inheritance** - Create new classes based on existing ones
3. **Polymorphism** - Use a single interface for different data types
4. **Abstraction** - Hide complex implementation details

## Inheritance Example
\`\`\`java
public class GraduateStudent extends Student {
    private String researchArea;

    public GraduateStudent(String name, int id, String researchArea) {
        super(name, id);
        this.researchArea = researchArea;
    }
}
\`\`\``,
              resources: [
                { label: 'OOP Concepts', url: 'https://www.oracle.com/java/technologies/oop-in-java.html' },
              ],
              order: 1,
            },
            {
              title: 'Data Structures in Java',
              summary: 'Explore ArrayList, HashMap, LinkedList, and other essential data structures.',
              content: `# Java Data Structures

## ArrayList
Dynamic arrays that can grow and shrink.

\`\`\`java
import java.util.ArrayList;

ArrayList<String> courses = new ArrayList<>();
courses.add("Computer Science");
courses.add("Mathematics");
courses.remove(0);
\`\`\`

## HashMap
Store key-value pairs for fast lookups.

\`\`\`java
import java.util.HashMap;

HashMap<String, Integer> grades = new HashMap<>();
grades.put("CS101", 95);
grades.put("MATH201", 88);
int csGrade = grades.get("CS101");
\`\`\`

## LinkedList
Doubly-linked list implementation for efficient insertions and deletions.

## When to Use Each
- **ArrayList**: Fast random access, slower insertions/deletions
- **LinkedList**: Fast insertions/deletions, slower random access
- **HashMap**: Fast key-based lookups, unordered
`,
              resources: [
                { label: 'Java Collections Framework', url: 'https://docs.oracle.com/javase/8/docs/technotes/guides/collections/' },
              ],
              order: 2,
            },
          ],
        },
      },
    });

    // Python Course
    const pythonCourse = await prisma.course.create({
      data: {
        subject: 'Computer Science',
        title: 'Python for Data Science',
        level: 'intermediate',
        description: 'Master Python programming for data analysis, visualization, and machine learning. Includes pandas, NumPy, and matplotlib.',
        lessons: {
          create: [
            {
              title: 'Python Fundamentals',
              summary: 'Quick review of Python basics and advanced features.',
              content: `# Python Fundamentals

## Variables and Types
\`\`\`python
name = "Howard"
age = 25
gpa = 3.8
is_student = True
\`\`\`

## Lists and Dictionaries
\`\`\`python
courses = ["CS", "Math", "Physics"]
student = {"name": "Alex", "id": 12345, "gpa": 3.8}
\`\`\`

## Functions
\`\`\`python
def calculate_grade(score):
    if score >= 90:
        return 'A'
    elif score >= 80:
        return 'B'
    else:
        return 'C'
\`\`\`

## List Comprehensions
\`\`\`python
squares = [x**2 for x in range(10)]
even_numbers = [x for x in range(20) if x % 2 == 0]
\`\`\``,
              resources: [
                { label: 'Python.org Tutorial', url: 'https://docs.python.org/3/tutorial/' },
              ],
              order: 0,
            },
            {
              title: 'NumPy and Pandas',
              summary: 'Learn data manipulation with NumPy arrays and Pandas DataFrames.',
              content: `# NumPy and Pandas

## NumPy Arrays
\`\`\`python
import numpy as np

arr = np.array([1, 2, 3, 4, 5])
matrix = np.array([[1, 2], [3, 4]])

# Operations
mean = np.mean(arr)
sum_vals = np.sum(arr)
\`\`\`

## Pandas DataFrames
\`\`\`python
import pandas as pd

data = {
    'name': ['Alice', 'Bob', 'Charlie'],
    'score': [95, 87, 92]
}

df = pd.DataFrame(data)
average = df['score'].mean()
filtered = df[df['score'] > 90]
\`\`\`

## Reading Files
\`\`\`python
df = pd.read_csv('data.csv')
df = pd.read_excel('data.xlsx')
\`\`\``,
              resources: [
                { label: 'NumPy Documentation', url: 'https://numpy.org/doc/' },
                { label: 'Pandas Documentation', url: 'https://pandas.pydata.org/docs/' },
              ],
              order: 1,
            },
          ],
        },
      },
    });

    // Calculus Course
    const calculusCourse = await prisma.course.create({
      data: {
        subject: 'Mathematics',
        title: 'Calculus I',
        level: 'intro',
        description: 'Introduction to differential and integral calculus. Topics include limits, derivatives, integrals, and applications.',
        lessons: {
          create: [
            {
              title: 'Limits and Continuity',
              summary: 'Understanding limits and continuous functions.',
              content: `# Limits and Continuity

## What is a Limit?
The limit describes the behavior of a function as the input approaches a particular value.

## Notation
lim(x→a) f(x) = L

This reads: "the limit of f(x) as x approaches a equals L"

## Properties of Limits
1. Sum Rule: lim(f + g) = lim f + lim g
2. Product Rule: lim(f · g) = lim f · lim g
3. Quotient Rule: lim(f / g) = lim f / lim g (if lim g ≠ 0)

## Continuity
A function is continuous at x = a if:
1. f(a) is defined
2. lim(x→a) f(x) exists
3. lim(x→a) f(x) = f(a)

## Example
f(x) = x² is continuous everywhere because it meets all three conditions at every point.`,
              resources: [
                { label: 'Khan Academy Calculus', url: 'https://www.khanacademy.org/math/calculus-1' },
              ],
              order: 0,
            },
            {
              title: 'Derivatives',
              summary: 'Learn to find derivatives and understand rates of change.',
              content: `# Derivatives

## Definition
The derivative measures the rate of change of a function.

f'(x) = lim(h→0) [f(x+h) - f(x)] / h

## Common Derivatives
- d/dx(x^n) = nx^(n-1)
- d/dx(sin x) = cos x
- d/dx(cos x) = -sin x
- d/dx(e^x) = e^x
- d/dx(ln x) = 1/x

## Derivative Rules
1. **Power Rule**: d/dx(x^n) = nx^(n-1)
2. **Product Rule**: d/dx(fg) = f'g + fg'
3. **Quotient Rule**: d/dx(f/g) = (f'g - fg') / g²
4. **Chain Rule**: d/dx(f(g(x))) = f'(g(x)) · g'(x)

## Applications
- Finding maximum and minimum values
- Analyzing motion (velocity and acceleration)
- Optimization problems`,
              resources: [
                { label: 'Derivative Calculator', url: 'https://www.derivative-calculator.net/' },
              ],
              order: 1,
            },
          ],
        },
      },
    });

    // Security+ Course
    const securityCourse = await prisma.course.create({
      data: {
        subject: 'Cybersecurity',
        title: 'CompTIA Security+ Certification Prep',
        level: 'intermediate',
        description: 'Comprehensive preparation for the Security+ certification exam. Covers threats, vulnerabilities, cryptography, and security architecture.',
        lessons: {
          create: [
            {
              title: 'Security Fundamentals',
              summary: 'Core security concepts including CIA triad and threat landscape.',
              content: `# Security Fundamentals

## The CIA Triad
The foundation of information security:

1. **Confidentiality** - Ensure data is accessible only to authorized users
2. **Integrity** - Maintain accuracy and trustworthiness of data
3. **Availability** - Ensure authorized users can access data when needed

## Security Concepts
- **Authentication** - Verifying identity (passwords, biometrics, tokens)
- **Authorization** - Determining access rights
- **Accounting** - Tracking user activities (logging)

## Common Threats
- **Malware** - Viruses, worms, trojans, ransomware
- **Phishing** - Social engineering via email
- **DDoS** - Distributed denial of service attacks
- **Man-in-the-Middle** - Intercepting communications

## Defense in Depth
Multiple layers of security controls:
- Physical security
- Network security
- Application security
- Data security`,
              resources: [
                { label: 'CompTIA Security+', url: 'https://www.comptia.org/certifications/security' },
              ],
              order: 0,
            },
            {
              title: 'Cryptography Basics',
              summary: 'Understanding encryption, hashing, and digital signatures.',
              content: `# Cryptography Basics

## Symmetric Encryption
Same key for encryption and decryption.
- **AES** (Advanced Encryption Standard) - Most widely used
- **DES** (Data Encryption Standard) - Legacy, deprecated
- Fast but requires secure key distribution

## Asymmetric Encryption
Public/private key pairs.
- **RSA** - Widely used for secure data transmission
- **ECC** (Elliptic Curve Cryptography) - More efficient
- Slower but solves key distribution problem

## Hashing
One-way functions that create fixed-size digests.
- **SHA-256** - Secure Hash Algorithm
- **MD5** - Legacy, broken, don't use
- Used for integrity checking and password storage

## Digital Signatures
Prove authenticity and integrity using asymmetric crypto.

## PKI (Public Key Infrastructure)
Framework for managing digital certificates:
- Certificate Authority (CA)
- Registration Authority (RA)
- Certificate Revocation Lists (CRL)`,
              resources: [
                { label: 'Cryptography Overview', url: 'https://en.wikipedia.org/wiki/Cryptography' },
              ],
              order: 1,
            },
          ],
        },
      },
    });

    console.log(`✅ Created ${4} courses with lessons`);

    console.log('✨ Database seeding completed successfully!');
  } catch (error) {
    console.error('❌ Error seeding database:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

seed()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
