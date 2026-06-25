import bcrypt from 'bcryptjs';
import { pool } from './pool';

const DOCTOR_PASSWORD = 'doctor123';

type DemoDoctor = {
  email: string;
  fullName: string;
  phone: string;
  specialization: string;
  bio: string;
  experienceYears: number;
  photoUrl: string;
};

type DemoPatient = {
  email: string;
  password: string;
  name: string;
  surname: string;
  lastname: string;
  phone: string;
};

type DemoService = {
  title: string;
  description: string;
  icon: string;
  iconPosition: 'left' | 'right';
};

type DemoFaq = {
  title: string;
  description: string;
};

type DemoAppointment = {
  patientEmail: string;
  doctorEmail: string;
  time: string;
  dayOffset: number;
};

const demoDoctors: DemoDoctor[] = [
  {
    email: 'surgeon@clinic.local',
    fullName: 'Ласточкин Михаил Андреевич',
    phone: '+7 900 100-10-10',
    specialization: 'Хирург',
    bio: 'Проводит плановые и малоинвазивные хирургические вмешательства.',
    experienceYears: 18,
    photoUrl: 'https://foto.mos.ru/image-proxy/upload/resize_cache/iblock/71c/s530076rdpyk1iij6omwlzpgnf6f94jc/1200_1200_1/%D0%93%D0%BE%D1%80%D0%BE%D0%B4%D1%81%D0%BA%D0%B0%D1%8F_%D0%BF%D0%BE%D0%BB%D0%B8%D0%BA%D0%BB%D0%B8%D0%BD%D0%B8%D0%BA%D0%B0_%E2%84%966_1.jpg',
  },
  {
    email: 'therapist@clinic.local',
    fullName: 'Соколова Анна Викторовна',
    phone: '+7 900 100-20-20',
    specialization: 'Терапевт',
    bio: 'Ведет первичные приемы и сопровождает пациентов по программе наблюдения.',
    experienceYears: 14,
    photoUrl: 'https://foto.mos.ru/image-proxy/upload/resize_cache/iblock/772/cn7wuwrxa7zo9hyze7qkuklzy6qnx57l/1200_1200_1/38.%20%D0%9F%D0%BE%D0%BB%D0%B8%D0%BA%D0%BB%D0%B8%D0%BD%D0%B8%D0%BA%D0%B0%20%D1%81%D0%BE%20%D1%81%D1%82%D0%B0%D1%82%D0%B8%D1%81%D1%82%D0%B0%D0%BC%D0%B8%20%D1%83%D0%BB.%20%D0%9C%D0%BE%D0%BB%D0%BE%D1%81%D1%82%D0%BE%D0%B2%D1%8B%D1%85%207%D0%90.jpg',
  },
  {
    email: 'cardio@clinic.local',
    fullName: 'Кузнецов Дмитрий Игоревич',
    phone: '+7 900 100-30-30',
    specialization: 'Кардиолог',
    bio: 'Специализируется на диагностике и лечении сердечно-сосудистых заболеваний.',
    experienceYears: 16,
    photoUrl: 'https://foto.mos.ru/image-proxy/upload/resize_cache/iblock/39c/y4muc0fkvz07vp9gnitori2vteuujowf/1200_1200_1/14.%20%D0%9F%D0%B5%D1%80%D0%B8%D0%BD%D0%B0%D1%82%D0%B0%D0%BB%D1%8C%D0%BD%D1%8B%D0%B9%20%D1%86%D0%B5%D0%BD%D1%82%D1%80%20%D0%93%D0%9A%D0%91%20%E2%84%96%2067%20%D0%B8%D0%BC.%20%D0%9B.%D0%90.%20%D0%92%D0%BE%D1%80%D0%BE%D1%85%D0%BE%D0%B1%D0%BE%D0%B2%D0%B0.jpg',
  },
  {
    email: 'neuro@clinic.local',
    fullName: 'Морозова Екатерина Павловна',
    phone: '+7 900 100-40-40',
    specialization: 'Невролог',
    bio: 'Работает с хроническими болевыми синдромами и нарушениями сна.',
    experienceYears: 11,
    photoUrl: 'https://foto.mos.ru/image-proxy/upload/resize_cache/iblock/fb5/z8ejjjdpj4sz0mr1vf74e7x99f16rw1j/1200_1200_1/0N5A6228.jpg',
  },
  {
    email: 'ophthalmo@clinic.local',
    fullName: 'Федоров Артём Сергеевич',
    phone: '+7 900 100-50-50',
    specialization: 'Офтальмолог',
    bio: 'Консультирует по вопросам зрения и проводит комплексную диагностику.',
    experienceYears: 10,
    photoUrl: 'https://foto.mos.ru/image-proxy/upload/resize_cache/iblock/5c1/0rgzwmauhwegoriqsaq3ufg8gxmny6sj/1200_1200_1/%D0%93%D0%BE%D1%80%D0%BE%D0%B4%D1%81%D0%BA%D0%B0%D1%8F_%D0%BF%D0%BE%D0%BB%D0%B8%D0%BA%D0%BB%D0%B8%D0%BD%D0%B8%D0%BA%D0%B0_%E2%84%966_32.jpg',
  },
  {
    email: 'gyn@clinic.local',
    fullName: 'Волкова Ольга Николаевна',
    phone: '+7 900 100-60-60',
    specialization: 'Гинеколог',
    bio: 'Ведет амбулаторный прием, профилактические осмотры и сопровождение пациенток.',
    experienceYears: 13,
    photoUrl: 'https://foto.mos.ru/image-proxy/upload/resize_cache/iblock/b56/u3ijonjogooh62nno9325r31azkas1cz/1200_1200_1/0N5A2091.jpg',
  },
  {
    email: 'derm@clinic.local',
    fullName: 'Белов Иван Юрьевич',
    phone: '+7 900 100-70-70',
    specialization: 'Дерматолог',
    bio: 'Помогает в лечении хронических дерматологических заболеваний.',
    experienceYears: 9,
    photoUrl: 'https://foto.mos.ru/image-proxy/upload/resize_cache/iblock/7dc/8qbn5bc0j8mubigf3o0or05h53gwct47/1200_1200_1/TV_04291.jpg',
  },
  {
    email: 'endo@clinic.local',
    fullName: 'Петрова Софья Александровна',
    phone: '+7 900 100-80-80',
    specialization: 'Эндокринолог',
    bio: 'Консультирует пациентов по заболеваниям щитовидной железы и обмена веществ.',
    experienceYears: 12,
    photoUrl: 'https://foto.mos.ru/image-proxy/upload/resize_cache/iblock/193/3ft0f668agh8rnot9ru6hg3jpoywkavq/1200_1200_1/%D0%A1%D1%82%D0%B0%D1%86%D0%B8%D0%BE%D0%BD%D0%B0%D1%80%D0%BD%D1%8B%D0%B9%20%D0%BA%D0%BE%D0%BC%D0%BF%D0%BB%D0%B5%D0%BA%D1%81%20%D0%93%D0%9A%D0%91%20%D0%B8%D0%BC%D0%B5%D0%BD%D0%B8%20%D0%92%D0%B5%D1%80%D0%B5%D1%81%D0%B0%D0%B5%D0%B2%D0%B0_19.jpg',
  },
];

const demoPatients: DemoPatient[] = [
  {
    email: 'gg@mail.ru',
    password: '11111111',
    name: 'Глеб',
    surname: 'Громов',
    lastname: 'Игоревич',
    phone: '+7 900 000-00-01',
  },
  {
    email: 'nick@mail.ru',
    password: '11111',
    name: 'Никита',
    surname: 'Иванов',
    lastname: 'Никитич',
    phone: '+7 900 000-00-02',
  },
];

const demoServices: DemoService[] = [
  {
    title: 'Операции',
    description: 'Наша клиника оснащена современными операционными залами и оборудованием, соответствующим международным стандартам. Все хирургические вмешательства проводят опытные специалисты с многолетней практикой. Мы выполняем как плановые, так и экстренные операции в различных направлениях — от общей хирургии до малоинвазивных методик. Послеоперационное наблюдение и реабилитация осуществляются под контролем лечащего врача.',
    icon: 'scalpel',
    iconPosition: 'left',
  },
  {
    title: 'Анализы',
    description: 'Наша клиника использует лучшее оборудование для проведения анализов, включая автоматизированные лабораторные комплексы последнего поколения. Мы предлагаем более 500 видов исследований: от общего анализа крови до сложных гормональных и генетических тестов. Результаты готовятся в кратчайшие сроки и доступны онлайн в вашем личном кабинете. Все пробы обрабатываются в собственной аккредитованной лаборатории, что гарантирует точность и конфиденциальность.',
    icon: 'beaker',
    iconPosition: 'right',
  },
  {
    title: 'Консультации с врачом',
    description: 'Вы можете записаться на приём к высококвалифицированным специалистам по более чем 30 направлениям: терапевты, кардиологи, неврологи, дерматологи, эндокринологи и другие. Каждая консультация включает тщательный осмотр, разбор жалоб и анамнеза, а также персонализированные рекомендации. При необходимости врач назначит дополнительные исследования или направит к узкому специалисту. Мы ценим ваше время — ожидание в очереди минимально благодаря продуманной системе записи.',
    icon: 'surgeon',
    iconPosition: 'left',
  },
  {
    title: 'Полный чекап здоровья',
    description: 'Комплексная программа «Полный чекап» позволяет за 1–2 дня пройти всестороннее обследование организма даже без явных симптомов. Программа включает анализы крови и мочи, ЭКГ, УЗИ внутренних органов, осмотр терапевта и профилактические скрининги по возрасту и полу. Такой подход помогает выявить риски заболеваний на ранних стадиях, когда их легче всего корректировать. По итогам вы получите подробный отчёт и рекомендации по поддержанию здоровья.',
    icon: 'checkUp',
    iconPosition: 'right',
  },
  {
    title: 'Плановые осмотры',
    description: 'Регулярные профилактические осмотры — залог долголетия и здоровья. Мы предлагаем индивидуальные программы для взрослых и детей, включающие осмотр врачей, базовые анализы и скрининги. Особенно важно проходить такие осмотры ежегодно после 40 лет или при наличии хронических заболеваний. Наши специалисты помогут составить график профилактики, адаптированный под ваш образ жизни, возраст и наследственность.',
    icon: 'magnifying',
    iconPosition: 'left',
  },
  {
    title: 'Выдача справок',
    description: 'Мы оперативно оформляем все виды медицинских справок: для школы, работы, водительской комиссии, бассейна, спортивных секций и других целей. Процедура занимает от 15 минут до 1 часа в зависимости от типа документа. Все справки соответствуют требованиям Минздрава и действительны на всей территории РФ. Запись возможна как онлайн, так и при личном визите — без длительного ожидания.',
    icon: 'paper',
    iconPosition: 'right',
  },
];

const demoFaq: DemoFaq[] = [
  {
    title: 'Как записаться на приём?',
    description: 'Вы можете записаться онлайн через наш сайт, в личном кабинете пациента, или позвонить по телефону +7 (XXX) XXX-XX-XX. При записи укажите ФИО, дату рождения и желаемую специальность врача.',
  },
  {
    title: 'Есть ли у вас выездные анализы на дом?',
    description: 'Да, мы предлагаем услугу забора биоматериалов на дому для пациентов любого возраста. Вызов медсестры возможен ежедневно с 8:00 до 20:00 — оформите заявку на сайте или по телефону.',
  },
  {
    title: 'Сколько времени занимает получение результатов анализов?',
    description: 'Большинство базовых анализов готовы в течение 1–2 часов. Сложные исследования (гормональные, генетические) могут занимать от 1 до 5 рабочих дней. Все результаты автоматически появляются в вашем личном кабинете.',
  },
  {
    title: 'Принимаете ли вы детей?',
    description: 'Да, в нашей клинике есть детское отделение с педиатрами, детским кардиологом, аллергологом и другими узкими специалистами. Приём ведётся с рождения.',
  },
  {
    title: 'Можно ли пройти полный чекап за один день?',
    description: 'Да, программа «Полный чекап» рассчитана на 1–2 дня. Она включает осмотр терапевта, УЗИ, ЭКГ, лабораторные анализы и индивидуальные рекомендации. Запись возможна без очереди.',
  },
  {
    title: 'Работаете ли вы по полису ОМС?',
    description: 'Наша клиника оказывает услуги исключительно на коммерческой основе и не работает с полисами ОМС. Однако все наши цены фиксированы и указаны на сайте без скрытых доплат.',
  },
  {
    title: 'Есть ли парковка у клиники?',
    description: 'Да, для пациентов предусмотрена бесплатная наземная парковка на 30 машин. Также рядом находится городская парковка с почасовой оплатой.',
  },
  {
    title: 'Как отменить или перенести запись?',
    description: 'Вы можете отменить или перенести запись через личный кабинет на сайте или в мобильном приложении. Просьба делать это не позднее чем за 2 часа до визита.',
  },
];

const demoAppointments: DemoAppointment[] = [
  {
    patientEmail: 'gg@mail.ru',
    doctorEmail: 'surgeon@clinic.local',
    time: '14:00',
    dayOffset: 1,
  },
  {
    patientEmail: 'gg@mail.ru',
    doctorEmail: 'cardio@clinic.local',
    time: '15:30',
    dayOffset: 2,
  },
  {
    patientEmail: 'gg@mail.ru',
    doctorEmail: 'neuro@clinic.local',
    time: '17:00',
    dayOffset: 3,
  },
];

export const demoCredentials = {
  email: 'gg@mail.ru',
  password: '11111111',
};

const upsertUserQuery = `
  INSERT INTO users (email, password, role, first_name, last_name, middle_name, phone)
  VALUES ($1, $2, $3, $4, $5, $6, $7)
  ON CONFLICT (email) DO UPDATE SET
    password = EXCLUDED.password,
    role = EXCLUDED.role,
    first_name = EXCLUDED.first_name,
    last_name = EXCLUDED.last_name,
    middle_name = EXCLUDED.middle_name,
    phone = EXCLUDED.phone,
    updated_at = NOW()
  RETURNING id
`;

function splitFullName(fullName: string) {
  const [surname = '', name = '', lastname = ''] = fullName.trim().split(/\s+/, 3);

  return { name, surname, lastname };
}

function buildFutureDate(time: string, dayOffset: number) {
  const [hoursRaw, minutesRaw] = time.split(':');
  const hours = Number(hoursRaw);
  const minutes = Number(minutesRaw);
  const scheduledAt = new Date(Date.UTC(2099, 0, 1 + dayOffset, hours, minutes, 0, 0));

  return scheduledAt.toISOString();
}

async function ensurePatient(patient: DemoPatient) {
  const passwordHash = await bcrypt.hash(patient.password, 10);

  await pool.query(upsertUserQuery, [
    patient.email,
    passwordHash,
    'patient',
    patient.name,
    patient.surname,
    patient.lastname,
    patient.phone,
  ]);
}

async function ensureDoctor(doctor: DemoDoctor) {
  const passwordHash = await bcrypt.hash(DOCTOR_PASSWORD, 10);
  const { name, surname, lastname } = splitFullName(doctor.fullName);

  const userResult = await pool.query<{ id: string }>(upsertUserQuery, [
    doctor.email,
    passwordHash,
    'doctor',
    name,
    surname,
    lastname,
    doctor.phone,
  ]);

  const specializationResult = await pool.query<{ id: number }>(
    `
      INSERT INTO specializations (name)
      VALUES ($1)
      ON CONFLICT (name) DO UPDATE SET name = EXCLUDED.name
      RETURNING id
    `,
    [doctor.specialization]
  );

  await pool.query(
    `
      INSERT INTO doctors (id, specialization_id, bio, experience_years, photo_url)
      VALUES ($1, $2, $3, $4, $5)
      ON CONFLICT (id) DO UPDATE SET
        specialization_id = EXCLUDED.specialization_id,
        bio = EXCLUDED.bio,
        experience_years = EXCLUDED.experience_years,
        photo_url = EXCLUDED.photo_url
    `,
    [
      userResult.rows[0].id,
      specializationResult.rows[0].id,
      doctor.bio,
      doctor.experienceYears,
      doctor.photoUrl,
    ]
  );
}

async function ensureService(service: DemoService) {
  await pool.query(
    `
      INSERT INTO services (title, description, icon, icon_position)
      VALUES ($1, $2, $3, $4)
      ON CONFLICT (title) DO UPDATE SET
        description = EXCLUDED.description,
        icon = EXCLUDED.icon,
        icon_position = EXCLUDED.icon_position
    `,
    [service.title, service.description, service.icon, service.iconPosition]
  );
}

async function ensureFaq(item: DemoFaq) {
  await pool.query(
    `
      INSERT INTO faqs (title, description)
      VALUES ($1, $2)
      ON CONFLICT (title) DO UPDATE SET
        description = EXCLUDED.description
    `,
    [item.title, item.description]
  );
}

async function ensureAppointment(appointment: DemoAppointment) {
  const patientResult = await pool.query<{ id: string }>(
    'SELECT id FROM users WHERE email = $1',
    [appointment.patientEmail]
  );
  const doctorResult = await pool.query<{ id: string }>(
    'SELECT id FROM users WHERE email = $1',
    [appointment.doctorEmail]
  );

  const patientId = patientResult.rows[0]?.id;
  const doctorId = doctorResult.rows[0]?.id;

  if (!patientId || !doctorId) {
    return;
  }

  await pool.query(
    `
      INSERT INTO appointments (patient_id, doctor_id, scheduled_at, display_time, notes)
      VALUES ($1, $2, $3, $4, $5)
      ON CONFLICT (patient_id, doctor_id, scheduled_at) DO NOTHING
    `,
    [
      patientId,
      doctorId,
      buildFutureDate(appointment.time, appointment.dayOffset),
      appointment.time,
      'Демо-запись для показа проекта',
    ]
  );
}

export async function seedDemoData() {
  await pool.query('BEGIN');
  try {
    for (const patient of demoPatients) {
      await ensurePatient(patient);
    }

    for (const doctor of demoDoctors) {
      await ensureDoctor(doctor);
    }

    for (const service of demoServices) {
      await ensureService(service);
    }

    for (const item of demoFaq) {
      await ensureFaq(item);
    }

    for (const appointment of demoAppointments) {
      await ensureAppointment(appointment);
    }

    await pool.query('COMMIT');
  } catch (error) {
    await pool.query('ROLLBACK');
    throw error;
  }
}
