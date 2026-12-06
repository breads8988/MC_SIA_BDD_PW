import { registerAuthSetup } from '@breads/pw-core';
import project from '../../project.config';

// Logs in once per role and saves the session to .auth/<role>.json.
registerAuthSetup(project);
