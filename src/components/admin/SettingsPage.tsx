import { FC, useMemo, useState } from 'react';
import { useAdminData } from '../../hooks/useAdminData';
import { ADMIN_EMAIL } from '../../data/constants';
import { adminOrderEmails, describeEmail, EmailStatus, marketingAction } from '../../services/admin';
import { inPeriod, periodOf } from '../../services/shopNumbers';
import { I } from './AdminIcon';
import { count } from './format';
import { Card, Chip, CopyButton, Field, Fold, PageHead } from './ui';
import { useBackToMore } from './useBackToMore';

type Test = { busy?: boolean; ok?: boolean; text?: string };
const Result: FC<{ t: Test }> = ({ t }) => (t.text ? <p className={t.ok ? 'ws-good' : 'ws-bad'} role="status">{t.text}</p> : null);

/** What an ad company answered about the sales we reported in the last 30 days */
const answered = (orders: any[], field: 'metaPurchase' | 'openaiOrder') => {
    const list = orders.filter(o => o[field]);
    const bad = list.filter(o => o[field].status === 'error').sort((a, b) => String(b[field].at).localeCompare(String(a[field].at)));
    return { sent: list.filter(o => o[field].status === 'sent').length, bad: bad.length, why: bad[0]?.[field].reason || '' };
};

const Connection: FC<{ name: string; on: boolean; off: string; a: ReturnType<typeof answered>; optional?: boolean }> = ({ name, on, off, a, optional }) => (
    <>
        <p><strong>{name}</strong> {on ? <Chip tone="green">Connected</Chip> : optional ? <Chip>Not set up</Chip> : <Chip tone="red">Not connected</Chip>}</p>
        <p className="ws-help">{on ? `${a.sent ? count(a.sent, 'sale') : 'No sales'} reported in the last 30 days.` : off}</p>
        {a.bad > 0 && <p className="ws-bad">{count(a.bad, 'sale')} refused. Last reason: “{a.why}”</p>}
    </>
);

export const SettingsPage: FC = () => {
    const { marketing, orders, now } = useAdminData();
    const back = useBackToMore();
    const [email, setEmail] = useState<Test & { emails?: EmailStatus }>({});
    const [meta, setMeta] = useState<Test>({});
    const [chat, setChat] = useState<Test>({});
    const [code, setCode] = useState('');

    const { m, o, google } = useMemo(() => {
        const recent = inPeriod(orders, periodOf('30d', now));
        return {
            m: answered(recent, 'metaPurchase'), o: answered(recent, 'openaiOrder'),
            google: recent.filter(x => x.recordedBy === 'admin' && (x.attribution?.last?.gclid || x.attribution?.first?.gclid)).length,
        };
    }, [orders, now]);

    const testEmail = async () => {
        setEmail({ busy: true });
        const res = await adminOrderEmails('test').catch(() => ({ error: 'That didn’t work. Check your connection and try again.', emails: undefined }));
        const ok = res.emails?.admin === 'sent' && res.emails?.customer === 'sent';
        setEmail({ ok, text: res.error || (ok ? 'Both emails were sent. Look in your inbox.' : `To you: ${describeEmail(res.emails?.admin)}. To the buyer: ${describeEmail(res.emails?.customer)}.`) });
    };
    const testAds = async (action: 'metaTest' | 'openaiTest', set: (t: Test) => void, good: string) => {
        set({ busy: true });
        const r = await marketingAction(action, action === 'metaTest' ? { testCode: code } : {}).catch(() => ({ error: 'That didn’t work. Check your connection and try again.' }));
        set({ ok: !r.error && r.status === 'sent', text: r.error || (r.status === 'sent' ? good : r.reason || r.status) });
    };

    return (
        <>
            <PageHead title="Settings" back={back} />
            <Card title="Order emails">
                <p className="ws-help">When an order is paid, you get an email and the buyer gets one too. The test sends both to {ADMIN_EMAIL}.</p>
                <button type="button" className="ws-btn" disabled={email.busy} onClick={testEmail}><I name="envelope" />{email.busy ? 'Sending…' : 'Send a test email'}</button>
                <Result t={email} />
            </Card>

            <Card title="Ad connections">
                <p className="ws-help">Your sales are reported to the ad companies, so their ads look for more people like your buyers.</p>
                <div className="ws-conn">
                    <Connection name="Meta (Instagram and Facebook)" on={marketing.metaConfigured} off="It needs a key from Meta, saved in Vercel as META_CAPI_ACCESS_TOKEN." a={m} />
                    <Fold title="Test it">
                        <Field label="Test code" hint="In Meta Events Manager: your pixel, Test events. It looks like TEST12345. A test isn’t counted as a sale."><input type="text" value={code} onChange={e => setCode(e.target.value.trim())} placeholder="TEST12345" autoComplete="off" /></Field>
                        <button type="button" className="ws-btn" disabled={meta.busy || !code || !marketing.metaConfigured} onClick={() => testAds('metaTest', setMeta, 'Sent. A purchase should show up under Test events within a minute.')}>{meta.busy ? 'Sending…' : 'Send a test sale'}</button>
                        <Result t={meta} />
                    </Fold>
                </div>
                <div className="ws-conn">
                    <Connection name="ChatGPT ads" on={!!marketing.openaiConfigured} off="Only needed if you run ads in ChatGPT. It needs their key, saved in Vercel as OPENAI_CAPI_KEY." a={o} optional />
                    <button type="button" className="ws-btn ws-btn--small" disabled={chat.busy || !marketing.openaiConfigured} onClick={() => testAds('openaiTest', setChat, 'It works. Nothing was counted.')}>{chat.busy ? 'Checking…' : 'Check it'}</button>
                    <Result t={chat} />
                </div>
                <div className="ws-conn">
                    <p><strong>Google Ads</strong> {marketing.googleAdsFeedUrl ? <Chip tone="green">Ready</Chip> : <Chip tone="red">Not ready</Chip>}</p>
                    <p className="ws-help">Website orders are counted by Google itself. WhatsApp sales from people who first clicked a Google ad are in a private file that Google can read every day. {google ? `${count(google, 'such sale')} in the last 30 days.` : 'None in the last 30 days.'}</p>
                    {marketing.googleAdsFeedUrl && (
                        <Fold title="Link and steps">
                            <p className="ws-copy"><code>{marketing.googleAdsFeedUrl}</code><CopyButton text={marketing.googleAdsFeedUrl} label="Copy the link" /></p>
                            <p className="ws-help">Keep this link to yourself.</p>
                            <ol className="ws-steps">
                                <li>In Google Ads: Goals, Conversions, New conversion action, Import. Choose “Other data sources or CRMs”, then “Track conversions from clicks”.</li>
                                <li>Name it exactly <code>WhatsApp purchase</code>. Category: Purchase. Value: a different one for each sale (default 3000). Count: One.</li>
                                <li>Then Uploads, Schedules, +. Choose HTTPS, paste the link, and run it daily. If HTTPS isn’t offered, make a Google Sheet, type <code>=IMPORTDATA("the link")</code> in cell A1, and schedule the upload from that sheet.</li>
                            </ol>
                        </Fold>
                    )}
                </div>
            </Card>
        </>
    );
};
