import { FC, FormEvent, InputHTMLAttributes, ReactNode, useEffect, useRef, useState } from 'react';
import { CheckoutBox, CheckoutForm, formProblems } from '../../lib/checkoutForm';
import { normalizeIndianPhone } from '../../utils/inputValidation';
import { lookupPin, warmPin } from '../../utils/pinLookup';

/** id of a box on the page, so the checkout can take the buyer to it */
export const boxId = (name: CheckoutBox) => `checkout-${name}`;

interface CheckoutFieldsProps {
    form: CheckoutForm;
    /** Changes one or more boxes */
    update: (change: (form: CheckoutForm) => Partial<CheckoutForm>) => void;
    countries: { code: string; country: string }[];
    /** Pay was tapped: also point out the boxes that are still empty */
    showAll: boolean;
    disabled: boolean;
    /** The email came from the account the buyer is signed in to */
    emailFromAccount: boolean;
    onSubmit: (e: FormEvent) => void;
}

/**
 * Where to send the bat: seven boxes for India. The PIN code fills in the city
 * and state, and a box is checked when the buyer leaves it, never while they
 * are still typing in it for the first time.
 */
export const CheckoutFields: FC<CheckoutFieldsProps> = ({ form, update, countries, showAll, disabled, emailFromAccount, onSubmit }) => {
    const india = form.country === 'India';
    const problems = formProblems(form);
    const [left, setLeft] = useState<Partial<Record<CheckoutBox, boolean>>>({});
    const [choosingCountry, setChoosingCountry] = useState(false);
    const [pinUnknown, setPinUnknown] = useState(false);

    // City and state that came from the PIN code. A new PIN code replaces them;
    // anything the buyer typed is left alone.
    const fromPin = useRef({ city: '', state: '' });
    useEffect(() => {
        setPinUnknown(false);
        if (!india) return;
        warmPin(form.zip);
        if (form.zip.length !== 6) return;
        let current = true;
        lookupPin(form.zip).then(found => {
            if (!current || !found) return;
            setPinUnknown(found === 'unknown');
            const before = fromPin.current;
            const place = found === 'unknown' ? { city: '', state: '' } : found;
            fromPin.current = place;
            update(now => ({
                city: !now.city.trim() || now.city === before.city ? place.city : now.city,
                state: !now.state.trim() || now.state === before.state ? place.state : now.state,
            }));
        });
        return () => { current = false; };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [form.zip, india]);

    /** One labelled box; `clean` tidies what is typed, `note` is the small line under it */
    const box = (
        name: CheckoutBox,
        label: string,
        input: InputHTMLAttributes<HTMLInputElement>,
        { clean = (v: string) => v, note, before }: { clean?: (value: string) => string; note?: ReactNode; before?: ReactNode } = {},
    ) => {
        const problem = problems[name];
        const wrong = !!problem && (showAll || !!left[name]);
        const id = boxId(name);
        const field = (
            <input
                type="text"
                {...input}
                id={id}
                name={name}
                value={form[name]}
                onChange={e => { const value = clean(e.target.value); update(() => ({ [name]: value })); }}
                onBlur={e => { input.onBlur?.(e); if (form[name].trim()) setLeft(l => ({ ...l, [name]: true })); }}
                required
                disabled={disabled}
                className={wrong ? 'error' : undefined}
                aria-invalid={wrong}
                aria-describedby={wrong || note ? `${id}-help` : undefined}
            />
        );
        return (
            <div className={`form-group form-group--${name} ${!problem ? 'is-right' : ''}`}>
                <label htmlFor={id}>{label} *</label>
                {before ? <div className="phone-input-group">{before}{field}</div> : field}
                {wrong
                    ? <span className="error-message" id={`${id}-help`}>{problem}</span>
                    : note && <span className="field-note" id={`${id}-help`}>{note}</span>}
            </div>
        );
    };

    const isIndianPhone = form.countryCode === '+91';

    return (
        <form id="checkout-form" onSubmit={onSubmit} noValidate>
            {box('name', 'Full name', { autoComplete: 'name', autoCapitalize: 'words', maxLength: 100 }, {
                // Letters in any script, spaces, hyphens, apostrophes (phones type a curly one) and dots
                clean: v => v.replace(/[‘’]/g, "'").replace(/[^\p{L}\p{M}\s\-'.]/gu, ''),
            })}

            {box('phone', isIndianPhone ? 'Mobile number' : 'Phone number', {
                type: 'tel',
                inputMode: 'numeric',
                autoComplete: 'tel-national',
                placeholder: isIndianPhone ? '10-digit number' : undefined,
                onBlur: () => { if (isIndianPhone) update(now => ({ phone: normalizeIndianPhone(now.phone) })); },
            }, {
                // India: room for a pasted "+91 98765 43210", tidied to 10 digits when the box is left
                clean: v => v.replace(/\D/g, '').slice(0, isIndianPhone ? 14 : 15),
                note: 'For your tracking ID and delivery updates on WhatsApp.',
                before: (
                    <select
                        name="countryCode"
                        value={form.countryCode}
                        onChange={e => { const countryCode = e.target.value; update(() => ({ countryCode })); }}
                        disabled={disabled}
                        className="country-code-select"
                        aria-label="Country code"
                    >
                        {countries.map(({ code, country }) => <option key={`${code}-${country}`} value={code}>{code} {country}</option>)}
                    </select>
                ),
            })}

            {box('email', 'Email', { type: 'email', inputMode: 'email', autoComplete: 'email', maxLength: 254 }, {
                clean: v => v.trimStart(),
                note: emailFromAccount ? 'Your signed-in email. We send your order confirmation here.' : 'We send your order confirmation here.',
            })}

            <p className="checkout-country">
                {india && !choosingCountry ? (
                    <>Delivering anywhere in <strong>India, free</strong>. <button type="button" onClick={() => setChoosingCountry(true)} disabled={disabled}>Other country?</button></>
                ) : (
                    <>
                        <label htmlFor="checkout-country">Country *</label>
                        <select
                            id="checkout-country"
                            name="country"
                            autoComplete="country-name"
                            value={form.country}
                            onChange={e => {
                                const country = e.target.value;
                                const code = countries.find(c => c.country === country)?.code;
                                setChoosingCountry(true);
                                update(now => ({
                                    country,
                                    // A phone number that is already in keeps its own country code
                                    ...(!now.phone && code ? { countryCode: code } : {}),
                                    // Cash on delivery is only for India
                                    ...(country !== 'India' ? { paymentMethod: 'full' } : {}),
                                }));
                            }}
                            disabled={disabled}
                        >
                            {countries.map(({ country }) => <option key={country} value={country}>{country}</option>)}
                        </select>
                    </>
                )}
            </p>

            <div className="form-row checkout-place">
                {box('zip', india ? 'PIN code' : 'ZIP or postal code', {
                    inputMode: india ? 'numeric' : 'text',
                    autoComplete: 'postal-code',
                    placeholder: india ? '6 digits' : undefined,
                }, {
                    clean: v => (india ? v.replace(/\D/g, '').slice(0, 6) : v.replace(/[^A-Za-z0-9\s-]/g, '').slice(0, 10)),
                    note: pinUnknown && 'We don’t know this PIN code. Please check it once more.',
                })}
                {box('city', india ? 'City or district' : 'City', { autoComplete: 'address-level2', maxLength: 100 })}
            </div>
            {box('state', 'State', { autoComplete: 'address-level1', maxLength: 100 })}
            {box('address', 'Address', {
                autoComplete: 'street-address',
                placeholder: 'House no., street, area, landmark',
                maxLength: 500,
            })}
        </form>
    );
};
