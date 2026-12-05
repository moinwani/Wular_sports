import { FC, ReactNode, useMemo, useState } from 'react';
import { useAdminData } from '../../hooks/useAdminData';
import { marketingAction } from '../../services/admin';
import { META_URL_PARAMS, classifyTouch, whatsappAdMessage } from '../../lib/marketing';
import { toDate } from '../../services/customers';
import { Icon } from '../common/Icon';

/** A line of text with a Copy button. */
export const CopyBox: FC<{ label: string; text: string }> = ({ label, text }) => {
    const [copied, setCopied] = useState(false);
    const copy = async () => {
        try {
            await navigator.clipboard.writeText(text);
            setCopied(true);
            setTimeout(() => setCopied(false), 1500);
        } catch {
            window.prompt('Copy this:', text);
        }
    };
    return (
        <div className="mk-copy">
            <span className="mk-copy__label">{label}</span>
            <div className="mk-copy__row">
                <code>{text}</code>
                <button className="btn" onClick={copy}><Icon name={copied ? 'fa-check' : 'fa-copy'} /> {copied ? 'Copied' : 'Copy'}</button>
            </div>
        </div>
    );
};

const Check: FC<{ ok: boolean; children: ReactNode }> = ({ ok, children }) => (
    <li className={ok ? 'ok' : 'todo'}>
        <Icon name={ok ? 'fa-check-circle' : 'fa-exclamation-circle'} />
        <span>{children}</span>
    </li>
);

export const MarketingSetup: FC = () => {
    const { marketing, orders } = useAdminData();
    const [testCode, setTestCode] = useState('');
    const [test, setTest] = useState<{ busy: boolean; text?: string; ok?: boolean }>({ busy: false });
    const [oaiTest, setOaiTest] = useState<{ busy: boolean; text?: string; ok?: boolean }>({ busy: false });
    const [now] = useState(() => Date.now());

    const health = useMemo(() => {
        const recent = orders.filter(o => (toDate(o.createdAt)?.getTime() || 0) > now - 30 * 86400000);
        const web = recent.filter(o => o.channel === 'website' || (!o.channel && o.source !== 'whatsapp_pre_website'));
        const tagged = web.filter(o => classifyTouch(o.attribution?.last) === 'meta_ads' || classifyTouch(o.attribution?.first) === 'meta_ads');
        const recorded = recent.filter(o => o.recordedBy === 'admin');
        const googleWa = recorded.filter(o => o.attribution?.last?.gclid || o.attribution?.first?.gclid).length;
        const lastSpend = marketing.spend.reduce((m, s) => (s.to > m ? s.to : m), '');
        // Meta's own reply to each purchase we reported (stored on the order)
        const reported = recent.filter(o => o.metaPurchase);
        const metaOf = (list: any[], status: string) => list.filter(o => o.metaPurchase?.status === status);
        const failed = metaOf(reported, 'error');
        const meta = {
            whatsappSent: metaOf(recorded, 'sent').length,
            websiteSent: metaOf(reported.filter(o => o.recordedBy !== 'admin'), 'sent').length,
            failed: failed.length,
            lastError: failed.sort((a, b) => String(b.metaPurchase.at).localeCompare(String(a.metaPurchase.at)))[0]?.metaPurchase?.reason || '',
            skipped: metaOf(reported, 'skipped').length,
        };
        const oaiReported = recent.filter(o => o.openaiOrder);
        const oaiFailed = oaiReported.filter(o => o.openaiOrder?.status === 'error');
        const openai = {
            sent: oaiReported.filter(o => o.openaiOrder?.status === 'sent').length,
            failed: oaiFailed.length,
            lastError: oaiFailed.sort((a, b) => String(b.openaiOrder.at).localeCompare(String(a.openaiOrder.at)))[0]?.openaiOrder?.reason || '',
            fromChatGpt: web.filter(o => o.attribution?.oppref).length,
        };
        return {
            meta,
            openai,
            webOrders: web.length,
            taggedOrders: tagged.length,
            recordedSales: recorded.length,
            googleWa,
            codes: marketing.campaigns.filter(c => c.code && c.status === 'active').length,
            lastSpend,
        };
    }, [orders, marketing, now]);

    const sendTest = async () => {
        setTest({ busy: true });
        const r = await marketingAction('metaTest', { testCode }).catch(() => ({ error: 'Could not reach the server.' }));
        if (r.error) return setTest({ busy: false, ok: false, text: r.error });
        setTest({
            busy: false,
            ok: r.status === 'sent',
            text: r.status === 'sent' ? 'Sent! Check the Test events tab in Meta Events Manager — a Purchase should appear within a minute.' : `${r.status}: ${r.reason}`,
        });
    };

    const checkOpenAi = async () => {
        setOaiTest({ busy: true });
        const r = await marketingAction('openaiTest', {}).catch(() => ({ error: 'Could not reach the server.' }));
        if (r.error) return setOaiTest({ busy: false, ok: false, text: r.error });
        setOaiTest({
            busy: false,
            ok: r.status === 'sent',
            text: r.status === 'sent' ? 'Connected — OpenAI accepted the key and the order format. (Test only: nothing was recorded.)' : `${r.status}: ${r.reason}`,
        });
    };

    const exampleCode = marketing.campaigns.find(c => c.code)?.code || 'L2';

    return (
        <div className="mk-stack">
            <section className="an-panel">
                <div className="an-head"><h2>Tracking health</h2><span className="an-note">last 30 days</span></div>
                <ul className="mk-checks">
                    <Check ok={marketing.metaConfigured}>
                        {marketing.metaConfigured
                            ? 'Meta is connected — paid website orders and the WhatsApp sales you record are reported to Meta from the server.'
                            : 'Meta isn’t connected on the server (META_CAPI_ACCESS_TOKEN missing in Vercel).'}
                    </Check>
                    <Check ok={health.meta.failed === 0 && health.meta.whatsappSent + health.meta.websiteSent > 0}>
                        Meta confirmed receiving {health.meta.whatsappSent} WhatsApp sale{health.meta.whatsappSent === 1 ? '' : 's'} and {health.meta.websiteSent} website sale{health.meta.websiteSent === 1 ? '' : 's'}.
                        {health.meta.failed > 0 && <> {health.meta.failed} were rejected — last reason: “{health.meta.lastError}”.</>}
                        {health.meta.skipped > 0 && <> {health.meta.skipped} skipped (older than 7 days).</>}
                    </Check>
                    <Check ok={!!marketing.openaiConfigured}>
                        {marketing.openaiConfigured
                            ? `OpenAI (ChatGPT ads) is connected — orders are reported from the server too. ${health.openai.sent} confirmed${health.openai.fromChatGpt ? `, ${health.openai.fromChatGpt} website order${health.openai.fromChatGpt === 1 ? '' : 's'} came from a ChatGPT ad click` : ''}.`
                            : 'OpenAI isn’t connected on the server (OPENAI_CAPI_KEY missing in Vercel). The browser pixel still works.'}
                        {health.openai.failed > 0 && <> {health.openai.failed} rejected — last reason: “{health.openai.lastError}”.</>}
                    </Check>
                    <Check ok={health.taggedOrders > 0}>
                        {health.taggedOrders} of {health.webOrders} website orders came from a tagged Meta ad link.
                        {health.taggedOrders === 0 && ' Add the URL parameters below to your website ads.'}
                    </Check>
                    <Check ok={health.codes > 0}>
                        {health.codes ? `${health.codes} running campaign${health.codes === 1 ? ' has' : 's have'} a WhatsApp code.` : 'No running campaign has a WhatsApp code yet.'}
                    </Check>
                    <Check ok={health.recordedSales > 0}>
                        {health.recordedSales} WhatsApp sale{health.recordedSales === 1 ? '' : 's'} recorded.
                        {health.recordedSales === 0 && ' Record every WhatsApp sale so it counts towards your ads.'}
                    </Check>
                    <Check ok={!!health.lastSpend && Date.parse(health.lastSpend) > now - 10 * 86400000}>
                        {health.lastSpend ? `Ad spend entered up to ${new Date(`${health.lastSpend}T00:00:00`).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}.` : 'No ad spend entered yet.'} Import it from Ads Manager once a week.
                    </Check>
                </ul>
            </section>

            <section className="an-panel">
                <div className="an-head"><h2>1 · Ads that open the website</h2></div>
                <p className="mk-p">In Ads Manager, open each ad → <strong>Destination</strong> → <strong>URL parameters</strong> → paste this. Every visit then carries the campaign, ad set and ad name — and so does the order.</p>
                <CopyBox label="URL parameters" text={META_URL_PARAMS} />
                <p className="mk-p crm-muted">If they tap the WhatsApp button on the site instead of buying, their message carries a <strong>Ref code</strong> (like WS-4X7KQ2) that links back to that ad.</p>
            </section>

            <section className="an-panel">
                <div className="an-head"><h2>2 · Ads that open WhatsApp directly</h2></div>
                <ol className="mk-steps">
                    <li>Create the campaign in <strong>Campaigns &amp; spend</strong> and give it a short code, e.g. <code>{exampleCode}</code>.</li>
                    <li>In Ads Manager, set the ad’s WhatsApp <strong>pre-filled message</strong> to include that code:</li>
                </ol>
                <CopyBox label="Pre-filled message" text={whatsappAdMessage(exampleCode)} />
                <ol className="mk-steps" start={3}>
                    <li>When the chat turns into a sale, press <strong>Record WhatsApp sale</strong> and type the code. The sale is credited to that campaign and sent to Meta, matched by the customer’s phone number.</li>
                </ol>
            </section>

            <section className="an-panel">
                <div className="an-head"><h2>Google Ads · count WhatsApp sales</h2></div>
                <p className="mk-p">When someone clicks your Google ad, visits the site and then buys over WhatsApp, record the sale here as usual. It is added to a private file that Google Ads reads every day, so those sales count as conversions and Google learns who buys.</p>
                {marketing.googleAdsFeedUrl ? <CopyBox label="Private import link (keep it to yourself)" text={marketing.googleAdsFeedUrl} /> : <p className="crm-warn">The import link isn’t available on this server.</p>}
                <ol className="mk-steps">
                    <li>Google Ads → <strong>Goals → Conversions → + New conversion action → Import</strong> → “Other data sources or CRMs” → <strong>Track conversions from clicks</strong>.</li>
                    <li>Name it exactly <code>WhatsApp purchase</code>, category <strong>Purchase</strong>, value “Use different values for each conversion” (default 3000), count <strong>One</strong>.</li>
                    <li>Then <strong>Uploads → Schedules → +</strong>: choose <strong>HTTPS</strong>, paste the link above, and run it <strong>daily</strong>. If HTTPS isn’t offered, make a Google Sheet, type <code>=IMPORTDATA("the link")</code> in cell A1, and schedule the upload from that sheet.</li>
                </ol>
                <p className="mk-p crm-muted">{health.googleWa ? `${health.googleWa} WhatsApp sale${health.googleWa === 1 ? '' : 's'} from Google ad clicks in the last 30 days are in the file.` : 'No WhatsApp sale from a Google ad click recorded yet.'} Only sales from people who clicked a Google ad are listed; website orders are already counted by the Google tag.</p>
            </section>

            <section className="an-panel">
                <div className="an-head"><h2>3 · What the ads cost</h2></div>
                <p className="mk-p">Once a week: Ads Manager → Campaigns → pick the dates → <strong>Reports → Export table data → CSV</strong>, then import it under <strong>Campaigns &amp; spend</strong>. ROAS and cost per customer appear on the Overview.</p>
            </section>

            <section className="an-panel">
                <div className="an-head"><h2>Test the Meta connection</h2></div>
                <p className="mk-p">Meta Events Manager → your pixel → <strong>Test events</strong> → copy the test code (like TEST12345) and send a test purchase. It won’t count as a real sale.</p>
                <div className="mk-copy__row">
                    <input className="mk-input" value={testCode} onChange={e => setTestCode(e.target.value.trim())} placeholder="TEST12345" aria-label="Meta test event code" />
                    <button className="btn" onClick={sendTest} disabled={test.busy || !testCode || !marketing.metaConfigured}>{test.busy ? 'Sending…' : 'Send test purchase'}</button>
                </div>
                {test.text && <p className={test.ok ? 'crm-ok' : 'crm-warn'}>{test.text}</p>}
            </section>

            <section className="an-panel">
                <div className="an-head"><h2>Test the OpenAI connection</h2></div>
                <p className="mk-p">Checks your Conversions API key with OpenAI using a test order. Nothing is recorded in Ads Manager.</p>
                <div className="mk-copy__row">
                    <button className="btn" onClick={checkOpenAi} disabled={oaiTest.busy || !marketing.openaiConfigured}>{oaiTest.busy ? 'Checking…' : 'Check OpenAI connection'}</button>
                </div>
                {oaiTest.text && <p className={oaiTest.ok ? 'crm-ok' : 'crm-warn'}>{oaiTest.text}</p>}
            </section>
        </div>
    );
};
