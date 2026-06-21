// Sample data population script for the Student Dashboard
// Run with: node scripts/populate-sample-data.js

// Load DATABASE_URL from the project-root .env before instantiating Prisma.
require('dotenv').config({
  path: require('path').join(__dirname, '..', '.env'),
});

const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function populateSampleData() {
  console.log('Populating sample data...');

  try {
    // Clear existing data
    await prisma.updateFeed.deleteMany();
    await prisma.module.deleteMany();
    await prisma.prepCourse.deleteMany();
    await prisma.university.deleteMany();

    // Create universities
    const universities = await prisma.university.createMany({
      data: [
        {
          name: 'University of Oxford',
          country: 'United Kingdom',
          city: 'Oxford',
          description: 'One of the oldest and most prestigious universities in the world',
          website: 'https://www.ox.ac.uk',
        },
        {
          name: 'Harvard University',
          country: 'United States',
          city: 'Cambridge',
          description: 'Ivy League university founded in 1636',
          website: 'https://www.harvard.edu',
        },
        {
          name: 'University of Tokyo',
          country: 'Japan',
          city: 'Tokyo',
          description: 'Leading research university in Japan',
          website: 'https://www.u-tokyo.ac.jp/en/',
        },
        {
          name: 'ETH Zurich',
          country: 'Switzerland',
          city: 'Zurich',
          description: 'Leading Swiss university of science and technology',
          website: 'https://ethz.ch/en.html',
        },
      ],
    });

    console.log(`Created ${universities.count} universities`);

    // Get universities for reference
    const universityList = await prisma.university.findMany();

    // Create prep courses
    const prepCourses = await prisma.prepCourse.createMany({
      data: [
        {
          name: 'IELTS Preparation Course',
          description: 'Comprehensive IELTS preparation for Oxford',
          universityId: universityList[0].id,
        },
        {
          name: 'Advanced IELTS Program',
          description: 'Intensive IELTS training at Harvard',
          universityId: universityList[1].id,
        },
        {
          name: 'Japanese IELTS Course',
          description: 'IELTS preparation with Japanese support',
          universityId: universityList[2].id,
        },
        {
          name: 'English Proficiency Program',
          description: 'English language enhancement for international students',
          universityId: universityList[3].id,
        },
      ],
    });

    console.log(`Created ${prepCourses.count} prep courses`);

    // Get prep courses for reference
    const prepCourseList = await prisma.prepCourse.findMany();

    // Create modules for prep courses
    const modules = await prisma.module.createMany({
      data: [
        // IELTS Prep Course modules (Oxford)
        {
          title: 'IELTS Listening Strategies',
          content: 'Advanced listening techniques and practice tests for IELTS exam preparation',
          prepCourseId: prepCourseList[0].id,
          order: 1,
        },
        {
          title: 'IELTS Reading Comprehension',
          content: 'Advanced reading strategies and passage analysis techniques',
          prepCourseId: prepCourseList[0].id,
          order: 2,
        },
        {
          title: 'IELTS Writing Task 1',
          content: 'Academic writing task 1 preparation with sample essays and feedback',
          prepCourseId: prepCourseList[0].id,
          order: 3,
        },
        {
          title: 'IELTS Writing Task 2',
          content: 'Opinion and discussion essay writing for IELTS',
          prepCourseId: prepCourseList[0].id,
          order: 4,
        },
        {
          title: 'IELTS Speaking Interview Techniques',
          content: 'Mock interviews and speaking strategies for IELTS',
          prepCourseId: prepCourseList[0].id,
          order: 5,
        },

        // Advanced IELTS Program modules (Harvard)
        {
          title: 'IELTS Vocabulary Mastery',
          content: 'Extensive vocabulary building for IELTS success',
          prepCourseId: prepCourseList[1].id,
          order: 1,
        },
        {
          title: 'IELTS Grammar Refresher',
          content: 'Comprehensive grammar review for IELTS writing',
          prepCourseId: prepCourseList[1].id,
          order: 2,
        },
        {
          title: 'IELTS Time Management',
          content: 'Effective time management strategies for IELTS exam',
          prepCourseId: prepCourseList[1].id,
          order: 3,
        },
        {
          title: 'IELTS Mock Exam Series',
          content: 'Full-length practice exams with detailed analysis',
          prepCourseId: prepCourseList[1].id,
          order: 4,
        },

        // Japanese IELTS Course modules (Tokyo)
        {
          title: 'IELTS with Japanese Support',
          content: 'IELTS preparation materials translated and adapted for Japanese students',
          prepCourseId: prepCourseList[2].id,
          order: 1,
        },
        {
          title: 'Cultural Adaptation for IELTS',
          content: 'Understanding Western cultural contexts in IELTS essays',
          prepCourseId: prepCourseList[2].id,
          order: 2,
        },

        // English Proficiency Program modules (ETH Zurich)
        {
          title: 'Business English Communication',
          content: 'Professional English for academic and business settings',
          prepCourseId: prepCourseList[3].id,
          order: 1,
        },
        {
          title: 'Academic English Writing',
          content: 'Academic writing skills for international students',
          prepCourseId: prepCourseList[3].id,
          order: 2,
        },
      ],
    });

    console.log(`Created ${modules.count} modules`);

    // Create update feed entries
    const updates = await prisma.updateFeed.createMany({
      data: [
        {
          title: 'New IELTS Exam Format Announced',
          summary: 'Educational authorities have released updated IELTS examination formats starting next year',
          link: 'https://example.com/ielts-new-format',
          source: 'Education News',
          publishedAt: new Date('2024-12-15T10:00:00Z'),
        },
        {
          title: 'Oxford University Launches Online IELTS Program',
          summary: 'Oxford has announced a new online IELTS preparation course available globally',
          link: 'https://example.com/oxford-ielts-online',
          source: 'University News',
          publishedAt: new Date('2024-12-10T14:30:00Z'),
        },
        {
          title: 'Harvard Updates Admissions Requirements',
          summary: 'Harvard modifies standardized test requirements for international students',
          link: 'https://example.com/harvard-admissions-update',
          source: 'Admissions Updates',
          publishedAt: new Date('2024-12-05T09:15:00Z'),
        },
        {
          title: 'IELTS Band Scores Increase',
          summary: 'Official IELTS band score recalibration announced by British Council',
          link: 'https://example.com/ielts-band-recalibration',
          source: 'Testing Services',
          publishedAt: new Date('2024-11-28T16:45:00Z'),
        },
        {
          title: 'Top 10 Universities for International Students',
          summary: 'Annual ranking highlights best universities for international student enrollment',
          link: 'https://example.com/top-10-universities',
          source: 'Education Rankings',
          publishedAt: new Date('2024-11-20T11:20:00Z'),
        },
      ],
    });

    console.log(`Created ${updates.count} updates`);

    console.log('\n✅ Sample data populated successfully!');
    console.log('\nSummary:');
    console.log(`- Universities: ${universityList.length}`);
    console.log(`- Prep Courses: ${prepCourseList.length}`);
    console.log(`- Modules: ${modules.count}`);
    console.log(`- Updates: ${updates.count}`);

  } catch (error) {
    console.error('Error populating sample data:', error);
    throw error;
  }
}

// Execute if run directly
if (require.main === module) {
  populateSampleData()
    .then(async () => {
      await prisma.$disconnect();
      process.exit(0);
    })
    .catch(async (error) => {
      console.error(error);
      await prisma.$disconnect();
      process.exit(1);
    });
}

module.exports = { populateSampleData };