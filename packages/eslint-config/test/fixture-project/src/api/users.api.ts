import { baseURL } from '../../project.config';
import { buildUser } from '../data/user.factory';

export const usersApi = { baseURL, user: buildUser('Jane') };
