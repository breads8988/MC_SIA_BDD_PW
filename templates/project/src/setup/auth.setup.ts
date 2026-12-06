import { registerAuthSetup } from '@breads8988/pw-core';
import project from '../../project.config';

// Logs in once per role and saves the session to .auth/<role>.json.
registerAuthSetup(project);
