// Temporary sample data script — verifies the new routes have something to render.
require('dotenv').config({ path: require('path').join(__dirname, '.env') });
const { PrismaClient } = require('@prisma/client');
const p = new PrismaClient({});

async function main() {
  // Wipe in FK order so we don't have to fight constraints.
  await p.module.deleteMany();
  await p.prepCourse.deleteMany();
  await p.university.deleteMany();
  await p.updateFeed.deleteMany();

  const oxford = await p.university.create({
    data: {
      name: 'University of Oxford',
      country: 'United Kingdom',
      city: 'Oxford',
      description:
        'A collegiate research university in Oxford, England. There is evidence of teaching as early as 1096.',
      website: 'https://www.ox.ac.uk',
    },
  });

  const cambridge = await p.university.create({
    data: {
      name: 'University of Cambridge',
      country: 'United Kingdom',
      city: 'Cambridge',
      description:
        'A public research university in Cambridge, England. Founded in 1209.',
      website: 'https://www.cam.ac.uk',
    },
  });

  const mit = await p.university.create({
    data: {
      name: 'Massachusetts Institute of Technology',
      country: 'United States',
      city: 'Cambridge, MA',
      description:
        'A private land-grant research university in Cambridge, Massachusetts.',
      website: 'https://www.mit.edu',
    },
  });

  const toronto = await p.university.create({
    data: {
      name: 'University of Toronto',
      country: 'Canada',
      city: 'Toronto',
      description:
        'A public research university in Toronto, Ontario, Canada, located on the grounds that surround Queen’s Park.',
      website: 'https://www.utoronto.ca',
    },
  });

  const oxfordIelts = await p.prepCourse.create({
    data: {
      name: 'Oxford IELTS Preparation',
      description:
        'Intensive 12-week IELTS preparation for Oxford applicants. Covers all four bands.',
      universityId: oxford.id,
    },
  });

  const cambridgeIelts = await p.prepCourse.create({
    data: {
      name: 'Cambridge IELTS Preparation',
      description:
        'Cambridge-specific IELTS preparation with mock interviews and writing workshops.',
      universityId: cambridge.id,
    },
  });

  const mitIelts = await p.prepCourse.create({
    data: {
      name: 'MIT Graduate English Prep',
      description: 'Graduate-level English and academic writing for MIT.',
      universityId: mit.id,
    },
  });

  const torontoIelts = await p.prepCourse.create({
    data: {
      name: 'Toronto EAP',
      description:
        'English for Academic Purposes program aimed at Toronto applicants.',
      universityId: toronto.id,
    },
  });

  // 4 modules for oxford course, 3 for cambridge, 3 for mit, 3 for toronto
  const modules = [
    { courseId: oxfordIelts.id, title: 'Listening strategies', order: 1, content: 'Module 1 covers active listening strategies.\n\nWe focus on note-taking and identifying key signals in IELTS listening sections.' },
    { courseId: oxfordIelts.id, title: 'Reading speed', order: 2, content: 'Building reading speed without losing accuracy.\n\nSkimming, scanning, and detailed reading techniques.' },
    { courseId: oxfordIelts.id, title: 'Writing task 1', order: 3, content: 'Writing Task 1 essentials: charts, graphs, process diagrams.' },
    { courseId: oxfordIelts.id, title: 'Speaking fluency', order: 4, content: 'Speaking fluency drills and pronunciation work.' },
    { courseId: cambridgeIelts.id, title: 'Academic writing', order: 1, content: 'Academic writing foundations for Cambridge applicants.' },
    { courseId: cambridgeIelts.id, title: 'Critical reading', order: 2, content: 'Critical reading and argumentation skills.' },
    { courseId: cambridgeIelts.id, title: 'Interview prep', order: 3, content: 'Cambridge-style interview preparation.' },
    { courseId: mitIelts.id, title: 'Graduate writing', order: 1, content: 'Graduate-level academic writing.' },
    { courseId: mitIelts.id, title: 'Research communication', order: 2, content: 'Communicating research clearly.' },
    { courseId: mitIelts.id, title: 'TA English', order: 3, content: 'English for teaching assistants.' },
    { courseId: torontoIelts.id, title: 'EAP foundations', order: 1, content: 'EAP foundations: academic vocabulary and grammar.' },
    { courseId: torontoIelts.id, title: 'Lecture listening', order: 2, content: 'Listening to academic lectures.' },
    { courseId: torontoIelts.id, title: 'Seminar participation', order: 3, content: 'Participating effectively in seminars.' },
  ];

  for (const m of modules) {
    await p.module.create({
      data: {
        title: m.title,
        content: m.content,
        order: m.order,
        prepCourseId: m.courseId,
      },
    });
  }

  // 5 updates
  await p.updateFeed.createMany({
    data: [
      {
        title: 'IELTS 2026 format changes announced',
        summary: 'British Council announces minor changes to the IELTS Academic test format effective Q3 2026.',
        link: 'https://www.britishcouncil.org/ielts-2026',
        source: 'British Council',
        publishedAt: new Date('2026-06-15'),
      },
      {
        title: 'Oxford 2026 application deadlines',
        summary: 'Undergraduate application deadlines for 2026 entry confirmed. Apply by October 15.',
        link: 'https://www.ox.ac.uk/admissions/2026',
        source: 'University of Oxford',
        publishedAt: new Date('2026-06-10'),
      },
      {
        title: 'IDP opens new test centres',
        summary: 'IDP opens 12 new IELTS test centres across Asia and Africa.',
        link: 'https://www.idp.com/news/test-centres-2026',
        source: 'IDP',
        publishedAt: new Date('2026-06-01'),
      },
      {
        title: 'Cambridge writing band descriptors updated',
        summary: 'Updated writing band descriptors published by Cambridge Assessment English.',
        link: 'https://www.cambridgeenglish.org/writing-bands-2026',
        source: 'Cambridge English',
        publishedAt: new Date('2026-05-20'),
      },
      {
        title: 'Visa changes for international students',
        summary: 'UK announces streamlined visa process for international students starting Fall 2026.',
        link: 'https://www.gov.uk/student-visa-2026',
        source: 'GOV.UK',
        publishedAt: new Date('2026-05-15'),
      },
    ],
  });

  console.log('seeded: 4 universities, 4 prep courses, 13 modules, 5 updates');
}

main()
  .catch((e) => { console.error('ERR:', e.message); process.exit(1); })
  .finally(() => p.$disconnect());
