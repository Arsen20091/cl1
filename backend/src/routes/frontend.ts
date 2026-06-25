import { Router, Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import { pool } from '../db/pool';

const router = Router();

type UserRow = {
  id: string;
  email: string;
  password?: string;
  name: string;
  surname: string;
  lastname: string | null;
};

type DoctorInput = {
  id?: string;
  fullName?: string;
  photo?: string;
  specialization?: string;
};

function toFrontendUser(row: UserRow) {
  return {
    id: row.id,
    name: row.name,
    surname: row.surname,
    lastname: row.lastname || '',
    email: row.email,
  };
}

function isValidTime(time: string) {
  return /^([01]\d|2[0-3]):([0-5]\d)$/.test(time);
}

function buildScheduledAt(time: string) {
  const [hoursRaw, minutesRaw] = time.split(':');
  const hours = Number(hoursRaw);
  const minutes = Number(minutesRaw);
  const scheduledAt = new Date();

  scheduledAt.setHours(hours, minutes, 0, 0);
  if (scheduledAt.getTime() <= Date.now()) {
    scheduledAt.setDate(scheduledAt.getDate() + 1);
  }

  return scheduledAt.toISOString();
}

async function findUserByEmail(email: string) {
  const result = await pool.query<UserRow>(
    `
      SELECT id,
             email,
             password,
             first_name AS "name",
             last_name AS "surname",
             middle_name AS "lastname"
      FROM users
      WHERE email = $1
    `,
    [email]
  );

  return result.rows[0] || null;
}

router.get('/services', async (_req: Request, res: Response) => {
  try {
    const result = await pool.query(
      `
        SELECT id::text AS id,
               title,
               description,
               icon,
               icon_position AS "iconPosition"
        FROM services
        ORDER BY id
      `
    );

    res.json(result.rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Ошибка при получении услуг' });
  }
});

router.get('/faq', async (_req: Request, res: Response) => {
  try {
    const result = await pool.query(
      `
        SELECT id::text AS id,
               title,
               description
        FROM faqs
        ORDER BY id
      `
    );

    res.json(result.rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Ошибка при получении FAQ' });
  }
});

router.get('/doctors', async (_req: Request, res: Response) => {
  try {
    const result = await pool.query(
      `
        SELECT d.id::text AS id,
               TRIM(CONCAT(u.last_name, ' ', u.first_name, ' ', COALESCE(u.middle_name, ''))) AS "fullName",
               d.photo_url AS photo,
               s.name AS specialization
        FROM doctors d
        JOIN users u ON u.id = d.id
        LEFT JOIN specializations s ON s.id = d.specialization_id
        WHERE u.role = 'doctor'
        ORDER BY s.name NULLS LAST, u.last_name, u.first_name
      `
    );

    res.json(result.rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Ошибка при получении списка врачей' });
  }
});

router.post('/login', async (req: Request, res: Response) => {
  const { email, password } = req.body as { email?: string; password?: string };

  if (!email || !password) {
    res.status(400).json({ message: 'Email и пароль обязательны' });
    return;
  }

  try {
    const user = await findUserByEmail(email);
    if (!user?.password) {
      res.status(403).json({ message: 'User not found' });
      return;
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      res.status(403).json({ message: 'User not found' });
      return;
    }

    res.json(toFrontendUser(user));
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Ошибка при входе' });
  }
});

router.post('/registration', async (req: Request, res: Response) => {
  const { name, surname, lastname, email, password } = req.body as {
    name?: string;
    surname?: string;
    lastname?: string;
    email?: string;
    password?: string;
  };

  if (!name || !surname || !lastname || !email || !password) {
    res.status(400).json({ message: 'Все поля обязательны' });
    return;
  }

  try {
    const existingUser = await findUserByEmail(email);
    if (existingUser) {
      res.status(409).json({ message: 'Пользователь с таким email уже существует' });
      return;
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const result = await pool.query<UserRow>(
      `
        INSERT INTO users (email, password, role, first_name, last_name, middle_name)
        VALUES ($1, $2, 'patient', $3, $4, $5)
        RETURNING id,
                  email,
                  first_name AS "name",
                  last_name AS "surname",
                  middle_name AS "lastname"
      `,
      [email, passwordHash, name, surname, lastname]
    );

    res.status(201).json(toFrontendUser(result.rows[0]));
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Ошибка при регистрации' });
  }
});

router.post('/appoint', async (req: Request, res: Response) => {
  const { user: userEmail, doctor, time } = req.body as {
    user?: string;
    doctor?: DoctorInput;
    time?: string;
  };

  if (!userEmail || !doctor?.id || !time) {
    res.status(400).json({ message: 'Не все данные' });
    return;
  }

  if (!isValidTime(time)) {
    res.status(400).json({ message: 'Некорректное время записи' });
    return;
  }

  try {
    const patientResult = await pool.query<{ id: string }>(
      'SELECT id FROM users WHERE email = $1',
      [userEmail]
    );
    const doctorResult = await pool.query<{ id: string }>(
      `
        SELECT d.id
        FROM doctors d
        JOIN users u ON u.id = d.id
        WHERE d.id = $1 AND u.role = 'doctor'
      `,
      [doctor.id]
    );

    const patientId = patientResult.rows[0]?.id;
    const doctorId = doctorResult.rows[0]?.id;

    if (!patientId || !doctorId) {
      res.status(404).json({ message: 'Пользователь или врач не найден' });
      return;
    }

    const conflictResult = await pool.query<{ id: string }>(
      `
        SELECT id
        FROM appointments
        WHERE doctor_id = $1
          AND display_time = $2
      `,
      [doctorId, time]
    );

    if (conflictResult.rows.length > 0) {
      res.status(409).json({ message: 'Это время уже занято' });
      return;
    }

    const insertResult = await pool.query<{ id: string }>(
      `
        INSERT INTO appointments (patient_id, doctor_id, scheduled_at, display_time)
        VALUES ($1, $2, $3, $4)
        RETURNING id
      `,
      [patientId, doctorId, buildScheduledAt(time), time]
    );

    res.status(201).json({
      message: 'Запись успешно создана',
      appointment: {
        id: insertResult.rows[0].id,
        doctor: {
          id: doctor.id,
          fullName: doctor.fullName,
          photo: doctor.photo,
          specialization: doctor.specialization,
        },
        time,
      },
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Ошибка при создании записи' });
  }
});

router.post('/appointments', async (req: Request, res: Response) => {
  const { email } = req.body as { email?: string };

  if (!email) {
    res.json([]);
    return;
  }

  try {
    const result = await pool.query(
      `
        SELECT a.id::text AS id,
               COALESCE(a.display_time, TO_CHAR(a.scheduled_at, 'HH24:MI')) AS time,
               json_build_object(
                 'id', d.id::text,
                 'fullName', TRIM(CONCAT(u.last_name, ' ', u.first_name, ' ', COALESCE(u.middle_name, ''))),
                 'photo', d.photo_url,
                 'specialization', s.name
               ) AS doctor
        FROM appointments a
        JOIN users patient ON patient.id = a.patient_id
        JOIN doctors d ON d.id = a.doctor_id
        JOIN users u ON u.id = d.id
        LEFT JOIN specializations s ON s.id = d.specialization_id
        WHERE patient.email = $1
        ORDER BY a.scheduled_at ASC, a.created_at ASC
      `,
      [email]
    );

    res.json(result.rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Ошибка при получении записей' });
  }
});

router.delete('/appointments/:appointmentId', async (req: Request, res: Response) => {
  const appointmentId = req.params.appointmentId;
  const email = req.headers.authorization;

  if (!appointmentId) {
    res.status(400).json({ message: 'Некорректный идентификатор записи' });
    return;
  }

  try {
    const result = await pool.query<{ id: string }>(
      `
        DELETE FROM appointments a
        USING users u
        WHERE a.patient_id = u.id
          AND a.id = $1
          AND ($2::text IS NULL OR u.email = $2)
        RETURNING a.id
      `,
      [appointmentId, email || null]
    );

    if (result.rows.length === 0) {
      res.status(404).json({ message: 'Запись не найдена' });
      return;
    }

    res.json({ message: 'Запись удалена' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Ошибка при удалении записи' });
  }
});

router.post('/consultations', async (req: Request, res: Response) => {
  const { name, surname, lastname, email } = req.body as {
    name?: string;
    surname?: string;
    lastname?: string;
    email?: string;
  };

  if (!name || !surname || !lastname || !email) {
    res.status(400).json({ message: 'Все поля обязательны' });
    return;
  }

  try {
    const result = await pool.query(
      `
        INSERT INTO consultations (name, surname, lastname, email)
        VALUES ($1, $2, $3, $4)
        RETURNING id::text AS id,
                  name,
                  surname,
                  lastname,
                  email
      `,
      [name, surname, lastname, email]
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Ошибка при отправке консультации' });
  }
});

export default router;
