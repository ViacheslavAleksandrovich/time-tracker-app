import {
  PrismaClient,
  UserWorkFormat,
  UserStatus,
  ProjectStatus,
  UserProjectStatus,
  UserProjectPosition,
} from '@prisma/client';
import { faker } from '@faker-js/faker';

const prisma = new PrismaClient();

const USER_COUNT = 35;
const PM_COUNT = 5;
const PROJECT_COUNT = 20;
const ASSIGNMENT_RATE = 0.95;
const REASSIGN_CHANCE = 0.3;
const WORKERS_MIN = 1;
const WORKERS_MAX = 6;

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
  await prisma.userProject.deleteMany();
  await prisma.project.deleteMany();
  await prisma.user.deleteMany();

  console.log('🗑️  Cleaned existing data');

  async function createUser({ workFormat }: { workFormat: UserWorkFormat }) {
    const firstName = faker.person.firstName();
    const lastName = faker.person.lastName();
    return prisma.user.create({
      data: {
        email: faker.internet.email({ firstName, lastName }),
        realName: `${firstName} ${lastName}`,
        username: faker.internet.username({ firstName, lastName }).toLowerCase(),
        discordId: faker.string.numeric(18),
        status: UserStatus.ACTIVE,
        workFormat,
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
      })
    );
  }
  const projectManagers = await Promise.all(pmPromises);

  console.log(`✅ Created ${projectManagers.length} project managers`);

  const allUsers = [...users, ...projectManagers];

  const projects = [];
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

  for (let i = 0; i < PROJECT_COUNT; i++) {
    const status = getRandomElement(projectStatuses);
    const startDate = faker.date.past({ years: 1 });
    let endDate = null;

    if (status === ProjectStatus.COMPLETED || status === ProjectStatus.CANCELLED) {
      endDate = faker.date.between({ from: startDate, to: new Date() });
    }

    const hasProjectManager = Math.random() < 0.9;
    const projectManager = hasProjectManager ? getRandomElement(projectManagers) : null;

    const project = await prisma.project.create({
      data: {
        name: `${faker.company.buzzAdjective()} ${faker.company.buzzNoun()}`,
        emoji: projectEmojis[i],
        status,
        startDate,
        endDate,
        projectManagerId: projectManager?.id,
        avatarUrl: faker.image.avatar(),
      },
    });
    projects.push(project);
  }

  console.log(`✅ Created ${projects.length} projects`);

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

  for (const project of projects) {
    const workersCount = getRandomInt(WORKERS_MIN, WORKERS_MAX);

    const availableUsers = usersForProjects.filter(
      user => !assignedUserIds.has(user.id) || Math.random() < REASSIGN_CHANCE
    );

    const selectedUsers = availableUsers
      .sort(() => Math.random() - 0.5)
      .slice(0, Math.min(workersCount, availableUsers.length));

    for (const user of selectedUsers) {
      const positions = [
        UserProjectPosition.DEVELOPER,
        UserProjectPosition.DESIGNER,
        UserProjectPosition.QA,
        UserProjectPosition.TEAM_LEAD,
        UserProjectPosition.TECH_LEAD,
        UserProjectPosition.HELPER,
        UserProjectPosition.OTHER,
      ];

      await prisma.userProject.create({
        data: {
          userId: user.id,
          projectId: project.id,
          status: getUserProjectStatusByProjectStatus(project.status),
          position: getRandomElement(positions),
        },
      });

      assignedUserIds.add(user.id);
    }
  }

  for (const user of usersForProjects) {
    if (!assignedUserIds.has(user.id)) {
      const randomProject = getRandomElement(projects);

      await prisma.userProject.create({
        data: {
          userId: user.id,
          projectId: randomProject.id,
          status: getUserProjectStatusByProjectStatus(randomProject.status),
          position: getRandomElement([
            UserProjectPosition.DEVELOPER,
            UserProjectPosition.DESIGNER,
            UserProjectPosition.QA,
            UserProjectPosition.HELPER,
          ]),
        },
      });

      assignedUserIds.add(user.id);
    }
  }

  console.log(`Assigned users to projects`);
  console.log(`${assignedUserIds.size} users on projects, ${usersOnBench.length} users on bench`);

  console.log(`Summary:`);
  console.log(
    `   - Users: ${allUsers.length} (${users.length} regular + ${projectManagers.length} PMs)`
  );
  console.log(`   - Projects: ${projects.length}`);
  console.log(`   - Users on projects: ${assignedUserIds.size}`);
  console.log(`   - Users on bench: ${usersOnBench.length}`);
}

main()
  .catch(e => {
    console.error('❌ Error seeding database:', e);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
