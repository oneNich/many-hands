import { initializeApp } from 'firebase/app';
import { getFirestore, collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { firebaseConfig } from './src/firebase.config.js';

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

const firstNames = ['Alice', 'Bob', 'Charlie', 'Diana', 'Eve', 'Frank', 'Grace', 'Henry', 'Iris', 'Jack', 'Karen', 'Leo', 'Mary', 'Nathan', 'Olivia', 'Paul', 'Quinn', 'Rachel', 'Steve', 'Tina', 'Uma', 'Victor', 'Wendy', 'Xavier', 'Yara', 'Zack', 'Amy', 'Brad', 'Claire', 'David'];
const lastNames = ['Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 'Davis', 'Rodriguez', 'Martinez', 'Hernandez', 'Lopez', 'Gonzalez', 'Wilson', 'Anderson', 'Thomas', 'Taylor', 'Moore', 'Jackson', 'Martin', 'Lee', 'Scott', 'Walker', 'Hall', 'Allen', 'Young', 'King', 'Wright', 'Lopez', 'Hill'];
const issueTopics = ['Food Distribution', 'Meal Prep', 'Delivery Routes', 'Community Outreach', 'Inventory Management', 'Fundraising', 'Website Updates', 'Social Media', 'Volunteer Training', 'Equipment Maintenance'];
const taskDescriptions = ['Organize supplies', 'Prepare meals', 'Deliver packages', 'Sort donations', 'Update records', 'Make calls', 'Post updates', 'Train volunteers', 'Fix equipment', 'Count inventory'];
const commentTexts = [
  'Great work on this! Can we expedite it?',
  'I can help with this task tomorrow',
  'Need more clarification on the requirements',
  'Almost done with my part',
  'Thanks for taking the lead on this',
  'Should we schedule a team meeting?',
  'All materials are ready',
  'Updates look good, proceeding',
  'Let me know if you need any support',
  'Completed the deliverables as requested',
  'Quick question about the timeline',
  'Excellent effort everyone!',
  'Can someone review my work?',
  'Ready to move forward',
  'Please check the attached file'
];

function getRandomElement(array) {
  return array[Math.floor(Math.random() * array.length)];
}

function getRandomPhone() {
  const area = Math.floor(Math.random() * 900) + 100;
  const exchange = Math.floor(Math.random() * 900) + 100;
  const subscriber = Math.floor(Math.random() * 9000) + 1000;
  return `(${area}) ${exchange}-${subscriber}`;
}

function getRandomDate(daysBack = 30) {
  const date = new Date();
  date.setDate(date.getDate() - Math.floor(Math.random() * daysBack));
  return date;
}

async function populateDatabase() {
  try {
    console.log('Starting database population...\n');

    // Create 30 members
    console.log('Creating 30 members...');
    const memberIds = [];
    for (let i = 0; i < 30; i++) {
      const firstName = getRandomElement(firstNames);
      const lastName = getRandomElement(lastNames);
      const memberId = `member_${i + 1}`;

      await addDoc(collection(db, 'members'), {
        name: `${firstName} ${lastName}`,
        email: `${firstName.toLowerCase()}.${lastName.toLowerCase()}@example.com`,
        phone: getRandomPhone(),
        createdAt: getRandomDate(60),
      });
      memberIds.push(memberId);
    }
    console.log(`✓ Created 30 members\n`);

    // Create 100 issues
    console.log('Creating 100 issues...');
    const issueIds = [];
    for (let i = 0; i < 100; i++) {
      const issueDoc = await addDoc(collection(db, 'issues'), {
        title: `${getRandomElement(issueTopics)} - Issue ${i + 1}`,
        description: `This is a test issue for ${getRandomElement(issueTopics).toLowerCase()}. It needs attention and coordination from team members.`,
        status: ['open', 'in_progress', 'resolved'][Math.floor(Math.random() * 3)],
        ownerId: `user_${Math.floor(Math.random() * 30)}`,
        createdAt: getRandomDate(60),
        dueDate: null,
      });
      issueIds.push(issueDoc.id);
    }
    console.log(`✓ Created 100 issues\n`);

    // Create 300 tasks
    console.log('Creating 300 tasks...');
    const taskIds = [];
    let taskCount = 0;
    for (let i = 0; i < 300; i++) {
      const issueId = getRandomElement(issueIds);
      const memberId = Math.floor(Math.random() * 30);
      const isAssigned = Math.random() > 0.3; // 70% chance of being assigned

      const taskDoc = await addDoc(collection(db, 'tasks'), {
        issueId: issueId,
        title: `${getRandomElement(taskDescriptions)} - Task ${i + 1}`,
        description: `This task involves ${getRandomElement(taskDescriptions).toLowerCase()} as part of the community food bank initiative.`,
        status: ['todo', 'doing', 'done'][Math.floor(Math.random() * 3)],
        assigneeId: isAssigned ? `user_${memberId}` : null,
        createdBy: `user_${Math.floor(Math.random() * 30)}`,
        createdAt: getRandomDate(60),
        dueDate: null,
      });
      taskIds.push(taskDoc.id);
      taskCount++;

      if (taskCount % 50 === 0) {
        console.log(`  ${taskCount} tasks created...`);
      }
    }
    console.log(`✓ Created 300 tasks\n`);

    // Create comments on tasks
    console.log('Creating comments on tasks...');
    let commentCount = 0;
    for (const taskId of taskIds) {
      const numComments = Math.floor(Math.random() * 3) + 2; // 2-3 comments per task

      for (let i = 0; i < numComments; i++) {
        const authorId = `user_${Math.floor(Math.random() * 30)}`;
        await addDoc(collection(db, 'comments'), {
          taskId: taskId,
          authorId: authorId,
          text: getRandomElement(commentTexts),
          createdAt: getRandomDate(60),
        });
        commentCount++;
      }

      if (commentCount % 100 === 0) {
        console.log(`  ${commentCount} comments created...`);
      }
    }
    console.log(`✓ Created ${commentCount} comments\n`);

    console.log('✅ Database population complete!');
    console.log('\nSummary:');
    console.log('- 30 community members');
    console.log('- 100 issues');
    console.log('- 300 tasks distributed across issues');
    console.log('- 600+ comments on tasks');
    console.log('\nYour database is now ready for testing and demo video!');

  } catch (error) {
    console.error('Error populating database:', error);
  }
}

populateDatabase();
