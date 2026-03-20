import { faker } from '@faker-js/faker';
import {
  PrismaClient,
  ProjectStatus,
  TechnologyType,
  UserProjectPosition,
  UserProjectStatus,
  UserRole,
  UserStatus,
  UserWorkFormat,
} from '@prisma/client';
import { eachDayOfInterval, endOfMonth, isWeekend, startOfMonth, subMonths } from 'date-fns';

const prisma = new PrismaClient();

const USER_COUNT = 35;
const PM_COUNT = 5;
const PROJECT_COUNT = 20;
const ASSIGNMENT_RATE = 0.95;
const REASSIGN_CHANCE = 0.3;
const WORKERS_MIN = 1;
const WORKERS_MAX = 6;

const ALL_POSITIONS = [
  UserProjectPosition.DEVELOPER,
  UserProjectPosition.DESIGNER,
  UserProjectPosition.QA,
  UserProjectPosition.TEAM_LEAD,
  UserProjectPosition.TECH_LEAD,
  UserProjectPosition.HELPER,
  UserProjectPosition.OTHER,
];

const COMMON_POSITIONS = [
  UserProjectPosition.DEVELOPER,
  UserProjectPosition.DESIGNER,
  UserProjectPosition.QA,
  UserProjectPosition.HELPER,
];

function getRandomElement<T>(array: T[]): T {
  if (array.length === 0) {
    throw new Error('getRandomElement called with empty array');
  }
  return array[Math.floor(Math.random() * array.length)];
}

function getRandomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function getUserProjectStatusByProjectStatus(projectStatus: ProjectStatus): UserProjectStatus {
  switch (projectStatus) {
    case ProjectStatus.IN_PROGRESS:
      return UserProjectStatus.ACTIVE;
    case ProjectStatus.PAUSED:
      return UserProjectStatus.ON_HOLD;
    case ProjectStatus.NOT_STARTED:
    case ProjectStatus.COMPLETED:
    case ProjectStatus.CANCELLED:
    default:
      return UserProjectStatus.INACTIVE;
  }
}

async function main() {
  console.log('🌱 Seeding database...');

  // Clean existing data
  await prisma.$transaction([
    prisma.ptoLog.deleteMany(),
    prisma.timeLog.deleteMany(),
    prisma.userProject.deleteMany(),
    prisma.userTechnology.deleteMany(),
    prisma.project.deleteMany(),
    prisma.user.deleteMany(),
    prisma.technology.deleteMany(),
  ]);

  console.log('🗑️  Cleaned existing data');

  const technologiesData = [
    {
      name: 'Node.js',
      type: TechnologyType.BACKEND,
      image: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/nodejs/nodejs-original.svg',
    },
    {
      name: 'NestJS',
      type: TechnologyType.BACKEND,
      image: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/nestjs/nestjs-plain.svg',
    },
    {
      name: 'Express',
      type: TechnologyType.BACKEND,
      image: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/express/express-original.svg',
    },
    {
      name: 'PostgreSQL',
      type: TechnologyType.BACKEND,
      image:
        'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/postgresql/postgresql-original.svg',
    },
    {
      name: 'MongoDB',
      type: TechnologyType.BACKEND,
      image: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/mongodb/mongodb-original.svg',
    },
    {
      name: 'Python',
      type: TechnologyType.BACKEND,
      image: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/python/python-original.svg',
    },
    {
      name: 'Django',
      type: TechnologyType.BACKEND,
      image: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/django/django-plain.svg',
    },
    // Frontend Technologies
    {
      name: 'React',
      type: TechnologyType.FRONTEND,
      image: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/react/react-original.svg',
    },
    {
      name: 'TypeScript',
      type: TechnologyType.GENERAL,
      image:
        'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/typescript/typescript-original.svg',
    },
    {
      name: 'Vue.js',
      type: TechnologyType.FRONTEND,
      image: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/vuejs/vuejs-original.svg',
    },
    {
      name: 'Next.js',
      type: TechnologyType.FRONTEND,
      image: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/nextjs/nextjs-original.svg',
    },
    {
      name: 'Tailwind CSS',
      type: TechnologyType.FRONTEND,
      image: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/tailwindcss/tailwindcss-plain.svg',
    },
    // General Technologies
    {
      name: 'Git',
      type: TechnologyType.GENERAL,
      image: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/git/git-original.svg',
    },
    {
      name: 'Docker',
      type: TechnologyType.GENERAL,
      image: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/docker/docker-original.svg',
    },
    {
      name: 'Linux',
      type: TechnologyType.GENERAL,
      image: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/linux/linux-original.svg',
    },
    {
      name: 'Kubernetes',
      type: TechnologyType.GENERAL,
      image: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/kubernetes/kubernetes-plain.svg',
    },
    // Design Technologies
    {
      name: 'Figma',
      type: TechnologyType.DESIGN,
      image: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/figma/figma-original.svg',
    },
    {
      name: 'Adobe XD',
      type: TechnologyType.DESIGN,
      image: null,
    },
    {
      name: 'Sketch',
      type: TechnologyType.DESIGN,
      image: null,
    },
    // AI Technologies
    {
      name: 'TensorFlow',
      type: TechnologyType.AI,
      image:
        'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/tensorflow/tensorflow-original.svg',
    },
    {
      name: 'PyTorch',
      type: TechnologyType.AI,
      image: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/pytorch/pytorch-original.svg',
    },
    {
      name: 'OpenAI API',
      type: TechnologyType.AI,
      image: null,
    },
    {
      name: 'LangChain',
      type: TechnologyType.AI,
      image: null,
    },
  ];

  await prisma.technology.createMany({
    data: technologiesData,
  });

  const technologies = await prisma.technology.findMany();

  console.log(`Created ${technologies.length} technologies`);

  type CreateUserOptions = {
    workFormat: UserWorkFormat;
    role?: UserRole;
  };

  async function createUser({ workFormat, role = UserRole.EMPLOYEE }: CreateUserOptions) {
    const firstName = faker.person.firstName();
    const lastName = faker.person.lastName();
    return prisma.user.create({
      data: {
        email: faker.internet.email({ firstName, lastName }),
        realName: `${firstName} ${lastName}`,
        username: faker.internet.username({ firstName, lastName }).toLowerCase(),
        discordId: faker.string.numeric(18),
        status: UserStatus.ACTIVE,
        isActive: true,
        workFormat,
        role,
      },
    });
  }

  const userPromises = [];
  for (let i = 0; i < USER_COUNT; i++) {
    userPromises.push(
      createUser({
        workFormat: getRandomElement([UserWorkFormat.FULL_TIME, UserWorkFormat.PART_TIME]),
      })
    );
  }
  const users = await Promise.all(userPromises);

  console.log(`Created ${users.length} regular users`);

  const pmPromises = [];
  for (let i = 0; i < PM_COUNT; i++) {
    pmPromises.push(
      createUser({
        workFormat: UserWorkFormat.FULL_TIME,
        role: UserRole.MANAGER,
      })
    );
  }
  const projectManagers = await Promise.all(pmPromises);

  console.log(`✅ Created ${projectManagers.length} project managers`);

  const allUsers = [...users, ...projectManagers];

  const projectStatuses = [
    ProjectStatus.NOT_STARTED,
    ProjectStatus.IN_PROGRESS,
    ProjectStatus.COMPLETED,
    ProjectStatus.PAUSED,
    ProjectStatus.CANCELLED,
  ];

  const projectEmojis = [
    '🚀',
    '💻',
    '🎨',
    '📱',
    '🌟',
    '🔥',
    '⚡',
    '🎯',
    '💡',
    '🏆',
    '🌈',
    '🎪',
    '🎭',
    '🎬',
    '📊',
    '🔧',
    '⚙️',
    '🎮',
    '🏗️',
    '🌍',
  ];

  const projectDomains = [
    'Web Development',
    'Mobile Development',
    'Data Science',
    'Machine Learning',
    'DevOps',
    'Cloud Infrastructure',
    'E-Commerce',
    'FinTech',
    'HealthTech',
    'EdTech',
    'SaaS Platform',
    'IoT',
    'Cybersecurity',
    'Game Development',
    'Social Media',
    'Real Estate',
    'Logistics',
    'HR Tech',
    'MarTech',
    'AI Research',
  ];

  const projectPromises = [];
  for (let i = 0; i < PROJECT_COUNT; i++) {
    const status = getRandomElement(projectStatuses);
    const startDate = faker.date.past({ years: 1 });
    let endDate = null;

    if (status === ProjectStatus.COMPLETED || status === ProjectStatus.CANCELLED) {
      endDate = faker.date.between({ from: startDate, to: new Date() });
    }

    const hasProjectManager = Math.random() < 0.9;
    const projectManager = hasProjectManager ? getRandomElement(projectManagers) : null;

    const techCount = getRandomInt(4, 10);
    const shuffledTechs = fisherYatesShuffle(technologies);
    const selectedTechs = shuffledTechs.slice(0, Math.min(techCount, technologies.length));

    projectPromises.push(
      prisma.project.create({
        data: {
          name: `${faker.company.buzzAdjective()} ${faker.company.buzzNoun()}`,
          emoji: projectEmojis[i],
          description: faker.lorem.paragraph(),
          status,
          isBillable: Math.random() > 0.25,
          domain: projectDomains[i],
          startDate,
          endDate,
          projectManagerId: projectManager?.id,
          avatarUrl: faker.image.avatar(),
          technologies: {
            connect: selectedTechs.map(tech => ({ id: tech.id })),
          },
        },
      })
    );
  }

  const projects = await Promise.all(projectPromises);

  console.log(`✅ Created ${projects.length} projects with technologies`);

  const usersToAssign = Math.floor(allUsers.length * ASSIGNMENT_RATE);
  function fisherYatesShuffle<T>(array: T[]): T[] {
    const arr = [...array];
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  const shuffledUsers = fisherYatesShuffle(allUsers);
  const usersForProjects = shuffledUsers.slice(0, usersToAssign);
  const usersOnBench = shuffledUsers.slice(usersToAssign);

  console.log(
    `Assigning ${usersForProjects.length} users to projects, ${usersOnBench.length} users will be on bench`
  );

  const assignedUserIds = new Set<string>();
  const membersPerProject = new Map<string, number>();
  const userProjectsToCreate = [];

  for (const project of projects) {
    membersPerProject.set(project.id, 0);
  }

  for (const project of projects) {
    const workersCount = getRandomInt(WORKERS_MIN, WORKERS_MAX);

    const availableUsers = usersForProjects.filter(
      user => !assignedUserIds.has(user.id) || Math.random() < REASSIGN_CHANCE
    );

    const selectedUsers = availableUsers
      .sort(() => Math.random() - 0.5)
      .slice(0, Math.min(workersCount, availableUsers.length));

    for (const user of selectedUsers) {
      const currentMembers = membersPerProject.get(project.id) || 0;
      if (currentMembers >= WORKERS_MAX) {
        break;
      }

      userProjectsToCreate.push({
        userId: user.id,
        projectId: project.id,
        status: getUserProjectStatusByProjectStatus(project.status),
        position: getRandomElement(ALL_POSITIONS),
      });

      assignedUserIds.add(user.id);
      membersPerProject.set(project.id, currentMembers + 1);
    }
  }

  for (const user of usersForProjects) {
    if (!assignedUserIds.has(user.id)) {
      const projectsWithCapacity = projects.filter(
        project => (membersPerProject.get(project.id) || 0) < WORKERS_MAX
      );

      if (projectsWithCapacity.length === 0) {
        continue;
      }

      const randomProject = getRandomElement(projectsWithCapacity);

      userProjectsToCreate.push({
        userId: user.id,
        projectId: randomProject.id,
        status: getUserProjectStatusByProjectStatus(randomProject.status),
        position: getRandomElement(COMMON_POSITIONS),
      });

      assignedUserIds.add(user.id);
      membersPerProject.set(randomProject.id, (membersPerProject.get(randomProject.id) || 0) + 1);
    }
  }

  if (userProjectsToCreate.length > 0) {
    await prisma.userProject.createMany({
      data: userProjectsToCreate,
    });
  }

  console.log(`Assigned users to projects`);
  console.log(
    `${assignedUserIds.size} users on projects, ${allUsers.length - assignedUserIds.size} users on bench`
  );

  const userTechnologiesToCreate = [];
  for (const user of allUsers) {
    const techCount = getRandomInt(3, 8);
    const shuffledTechs = fisherYatesShuffle(technologies);
    const selectedTechs = shuffledTechs.slice(0, Math.min(techCount, technologies.length));

    for (const tech of selectedTechs) {
      const rating = getRandomInt(0, 10);
      userTechnologiesToCreate.push({
        userId: user.id,
        technologyId: tech.id,
        rating,
      });
    }
  }

  if (userTechnologiesToCreate.length > 0) {
    await prisma.userTechnology.createMany({
      data: userTechnologiesToCreate,
    });
  }

  console.log(`Assigned ${userTechnologiesToCreate.length} technologies to users`);

  const projectTechCount = await prisma.project.findMany({
    select: {
      _count: {
        select: { technologies: true },
      },
    },
  });
  const totalProjectTech = projectTechCount.reduce((sum, p) => sum + p._count.technologies, 0);

  console.log(`Total ${totalProjectTech} project-technology relations`);

  console.log(`Summary:`);
  console.log(
    `   - Users: ${allUsers.length} (${users.length} regular + ${projectManagers.length} PMs)`
  );
  console.log(`   - Projects: ${projects.length}`);
  console.log(`   - Technologies: ${technologies.length}`);
  console.log(`   - Users on projects: ${assignedUserIds.size}`);
  console.log(`   - Users on bench: ${allUsers.length - assignedUserIds.size}`);
  console.log(`   - User-Technology relations: ${userTechnologiesToCreate.length}`);
  console.log(`   - Project-Technology relations: ${totalProjectTech}`);

  const SEED_MONTHS = [subMonths(new Date(), 1), new Date()];
  const MAX_DAILY_HOURS = 8;
  const PTO_RATE = 0.15;

  const allTimeLogsToCreate: {
    userId: string;
    projectId: string;
    date: Date;
    hours: number;
    description: string;
  }[] = [];

  const allAssignments = await prisma.userProject.findMany({
    select: { userId: true, projectId: true },
  });

  const userProjectMap = new Map<string, string[]>();
  for (const a of allAssignments) {
    if (!userProjectMap.has(a.userId)) userProjectMap.set(a.userId, []);
    userProjectMap.get(a.userId)!.push(a.projectId);
  }

  for (const seedMonth of SEED_MONTHS) {
    const monthStart = startOfMonth(seedMonth);
    const monthEnd = endOfMonth(seedMonth);
    const workingDays = eachDayOfInterval({ start: monthStart, end: monthEnd }).filter(
      d => !isWeekend(d)
    );

    for (const [userId, projectIds] of userProjectMap.entries()) {
      for (const day of workingDays) {
        if (Math.random() > 0.8) continue;

        const activeProjects = projectIds.filter(() => Math.random() > 0.4);
        if (activeProjects.length === 0) continue;

        const hoursPerProject = parseFloat((MAX_DAILY_HOURS / activeProjects.length).toFixed(2));

        for (const projectId of activeProjects) {
          const hours = parseFloat(
            Math.max(0.5, hoursPerProject + (Math.random() * 2 - 1)).toFixed(2)
          );

          allTimeLogsToCreate.push({
            userId,
            projectId,
            date: day,
            hours,
            description: faker.lorem.sentence(),
          });
        }
      }
    }
  }

  const BATCH_SIZE = 500;
  for (let i = 0; i < allTimeLogsToCreate.length; i += BATCH_SIZE) {
    const batch = allTimeLogsToCreate.slice(i, i + BATCH_SIZE);
    await prisma.timeLog.createMany({ data: batch });
  }

  console.log(
    `✅ Created ${allTimeLogsToCreate.length} time logs across ${SEED_MONTHS.length} months`
  );

  const ptoLogsToCreate: { userId: string; date: Date; hours: number }[] = [];

  for (const seedMonth of SEED_MONTHS) {
    const monthStart = startOfMonth(seedMonth);
    const monthEnd = endOfMonth(seedMonth);
    const workingDays = eachDayOfInterval({ start: monthStart, end: monthEnd }).filter(
      d => !isWeekend(d)
    );

    const usersWithPto = allUsers.filter(() => Math.random() < PTO_RATE);

    for (const user of usersWithPto) {
      const ptoDaysCount = getRandomInt(1, 3);
      const shuffledDays = fisherYatesShuffle(workingDays).slice(0, ptoDaysCount);

      for (const day of shuffledDays) {
        ptoLogsToCreate.push({ userId: user.id, date: day, hours: 8 });
      }
    }
  }

  if (ptoLogsToCreate.length > 0) {
    await prisma.ptoLog.createMany({ data: ptoLogsToCreate });
  }

  console.log(`✅ Created ${ptoLogsToCreate.length} PTO log entries`);
}

main()
  .catch(e => {
    console.error('❌ Error seeding database:', e);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
