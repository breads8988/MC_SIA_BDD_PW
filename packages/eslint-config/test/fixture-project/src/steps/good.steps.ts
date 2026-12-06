import { fixtures } from '../fixtures';
import { buildUser } from '../data/user.factory';

export const stepContext = { fixtures, user: buildUser('Ann') };
