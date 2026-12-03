import type {User, UserAccount} from '../types/auth.types';
import {API_BASE_URL} from '../../../shared/config/api.config.ts';
import bcrypt from 'bcryptjs'

const USERS_URL = `${API_BASE_URL}/users`;
const SESSION_KEY = 'blog.session';
const SALT_ROUNDS = 12;

function validateCredentials(email: string, password: string) {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
        throw new Error('Enter a valid email address');
    }

    if (password.length < 6) {
        throw new Error('Password must be at least 6 characters long');
    }

    if (/\s/.test(password)) {
        throw new Error('Password must not contain spaces');
    }
}

async function getUserByEmail(email: string): Promise<UserAccount | undefined> {
    const normalizedEmail = email.trim().toLowerCase();

    const response = await fetch(
        `${USERS_URL}?email=${encodeURIComponent(normalizedEmail)}`
    );

    if (!response.ok) {
        throw new Error('Failed to fetch users');
    }

    const users: UserAccount[] = await response.json();

    return users.find(user => user.email.toLowerCase() === normalizedEmail);
}

function saveSession(account: UserAccount): User {
    const user: User = {
        id: account.id,
        email: account.email,
        favorites: account.favorites ?? []
    };

    localStorage.setItem(SESSION_KEY, JSON.stringify(user));

    return user;
}

export async function hashPassword(password: string): Promise<string> {
    return bcrypt.hash(password, SALT_ROUNDS);
}

export async function verifyPassword(password: string, passwordHash: string): Promise<boolean> {
    return bcrypt.compare(password, passwordHash);
}

export async function signIn(email: string, password: string): Promise<User> {
    validateCredentials(email, password);

    const account = await getUserByEmail(email);

    if (!account || !await verifyPassword(password, account.password)) {
        throw new Error('Invalid email or password');
    }

    return saveSession(account);
}

export async function signUp(email: string, password: string): Promise<User> {
    validateCredentials(email, password);

    const existingUser = await getUserByEmail(email);

    if (existingUser) {
        throw new Error('Email is already registered');
    }

    const passwordHash = await hashPassword(password);

    const response = await fetch(USERS_URL, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            email: email.trim().toLowerCase(),
            password: passwordHash,
            favorites: []
        })
    });

    if (!response.ok) {
        throw new Error('Failed to register user');
    }

    const account: UserAccount = await response.json();

    return saveSession(account);
}

export function getSession(): User | null {
    try {
        const session = localStorage.getItem(SESSION_KEY);

        return session ? JSON.parse(session) as User : null;
    } catch {
        localStorage.removeItem(SESSION_KEY);
        return null;
    }
}

export function signOut() {
    localStorage.removeItem(SESSION_KEY);
}