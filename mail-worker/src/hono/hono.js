import { Hono } from 'hono';
const app = new Hono();

import result from '../model/result';
import { cors } from 'hono/cors';

app.use('*', cors());

// These errors can happen before i18n is usable (e.g. KV/D1 not bound),
// so localize them here from the accept-language header the frontend sends.
function localized(c, zh, zhTw, en) {
	const lang = (c.req.header('accept-language') || '').toLowerCase();
	if (/^zh-(tw|hk|mo|hant)/.test(lang)) return `${zhTw}<br/>${en}`;
	if (lang.startsWith('zh')) return `${zh}<br/>${en}`;
	return en;
}

app.onError((err, c) => {
	if (err.name === 'BizError') {
		console.log(err.message);
	} else {
		console.error(err);
	}

	if (err.message === `Cannot read properties of undefined (reading 'get')`) {
		return c.json(result.fail(localized(c, 'KV数据库未绑定', 'KV 資料庫未綁定', 'KV database not bound'),502));
	}

	if (err.message === `Cannot read properties of undefined (reading 'put')`) {
		return c.json(result.fail(localized(c, 'KV数据库未绑定', 'KV 資料庫未綁定', 'KV database not bound'),502));
	}

	if (err.message === `Cannot read properties of undefined (reading 'prepare')`) {
		return c.json(result.fail(localized(c, 'D1数据库未绑定', 'D1 資料庫未綁定', 'D1 database not bound'),502));
	}

	if (err.message?.includes('D1_ERROR: no such column')) {
		return c.json(result.fail(localized(c, '请按照文档更新数据库', '請依照文件更新資料庫', 'Please update the database as documented'),502));
	}

	return c.json(result.fail(err.message, err.code));
});

export default app;
