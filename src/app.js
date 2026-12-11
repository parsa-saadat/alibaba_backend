import { config } from 'dotenv';
import { fileURLToPath } from 'node:url';

// Resolve backend/.env relative to this file, never the shell working directory.
const envPath = fileURLToPath(new URL('../.env', import.meta.url));
config({ path: envPath, quiet: true });
const { validateEnvironment } = await import('./config/environment.js');
const configurationErrors = validateEnvironment();
if (configurationErrors.length) {
  console.error(`Startup configuration error. Config file: ${envPath}`);
  for (const error of configurationErrors) console.error(`- ${error}`);
  process.exit(1);
}

// Load application dependencies only after environment initialization and validation.
const { domainDocument } = await import('./utils/helpers/content-fields.helper.js');
const { default: fxRoutes } = await import('./routes/fx/fx.route.js');
const { default: currencyFilter } = await import('./middleware/fx/currency.middleware.js');
const { default: i18nMiddleware } = await import('./middleware/i18n/i18n.middleware.js');
const { languages, defaultLanguage } = await import('./utils/helpers/localization.helper.js');
const { default: express } = await import('express');
const { default: cors } = await import('cors');
const { default: helmet } = await import('helmet');

const { default: routes } = await import('./routes/index.js');
const { default: corsOptions } = await import('./config/cros.config.js');
const { default: createLimiter } = await import('./middleware/safety/ratelimiter.middleware.js');
const { attachChatGateway } = await import('./module/chat/chat.gateway.js');


const app = express();
const rateLimiter = createLimiter({ windowMs: 15 * 60 * 1000, max: 200 });

app.use(i18nMiddleware);

app.use(express.json({ limit: '1mb' }));

app.use(express.urlencoded({ extended: false }));
app.use((req, res, next) => {
  if (req.body && typeof req.body === 'object') {
    const names = {};
    for (const field of ['firstname', 'lastname'])
      if (req.body[field] !== undefined) names[field] = req.body[field];
    req.body = domainDocument(req.body);
    Object.assign(req.body, names);
  }
  next();
});

app.use(helmet());

app.use(cors(corsOptions));

app.get('/health', (req, res) =>
  res.json({ body: { database: 'connected' }, success: true, status: 200 }),
);

app.get('/i18n/languages', (req, res) =>
  res.json({
    body: {
      default: defaultLanguage,
      languages: languages.map((code) => ({
        code,
        direction: ['fa', 'ar'].includes(code) ? 'rtl' : 'ltr',
      })),
    },
    status: 200,
    success: true,
    message: 'Languages fetched successfully',
  }),
);

app.use('/fx', rateLimiter, fxRoutes);
app.use(rateLimiter, currencyFilter, routes);
app.use((req, res) =>
  res.status(404).json({ body: null, status: 404, success: false, message: 'Not found' }),
);
app.use((err, req, res, next) => {
  if (res.headersSent) return next(err);
  const status = err.status >= 400 && err.status < 600 ? err.status : 500;
  res.status(status).json({
    body: null,
    status,
    success: false,
    message: status >= 500 ? 'Internal server error' : err.message,
  });
});

const port = process.env.PORT || 3000;
const host = process.env.HOST || 'localhost';

/* همان سرور HTTP چت زمان‌واقعی را روی مسیر /ws نگه می‌دارد (پورت جدا نه) */
const server = app.listen(port, host, () => {
  console.log(`Server is running on ${host} port ${port}`);
});

attachChatGateway(server);
