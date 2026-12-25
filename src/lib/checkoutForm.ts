import { buildCheckoutSchema } from '../utils/checkoutSchema';
import { splitFullName, validateFormData } from '../utils/inputValidation';

/** The boxes on the India checkout (/checkout), as the buyer fills them in */
export const EMPTY_CHECKOUT_FORM = {
    name: '',
    phone: '',
    countryCode: '+91',
    email: '',
    zip: '',
    city: '',
    state: '',
    address: '',
    country: 'India',
    paymentMethod: 'full',
};
export type CheckoutForm = typeof EMPTY_CHECKOUT_FORM;

/** Boxes from top to bottom, with the name used when something is missing */
export const CHECKOUT_BOXES = [
    ['name', 'full name'], ['phone', 'phone number'], ['email', 'email'],
    ['zip', 'PIN code'], ['city', 'city'], ['state', 'state'], ['address', 'address'],
] as const;
export type CheckoutBox = typeof CHECKOUT_BOXES[number][0];

/** The form the way the order API, emails and ads want it: first and last name apart */
export const toDetails = ({ name, ...rest }: CheckoutForm) => {
    const { firstName, lastName } = splitFullName(name);
    // "K Sharma", "M. S. Rawat": an initial is not a first name, so keep the name in one piece
    const initial = firstName.replace(/\P{L}/gu, '').length < 2;
    return {
        firstName: initial ? `${firstName} ${lastName}`.trim() : firstName,
        lastName: initial ? '' : lastName,
        ...rest,
    };
};

export const checkDetails = (form: CheckoutForm) =>
    validateFormData(toDetails(form), buildCheckoutSchema(form.countryCode === '+91', form.country === 'India'));

/** Boxes that still need attention, each with what to do about it. Empty = ready to pay. */
export const formProblems = (form: CheckoutForm): Partial<Record<CheckoutBox, string>> => {
    const { errors } = checkDetails(form);
    const india = form.country === 'India';
    const problems: Partial<Record<CheckoutBox, string>> = {};
    if (errors.firstName || errors.lastName) problems.name = 'Please enter your full name';
    if (errors.phone) {
        problems.phone = form.countryCode !== '+91' ? 'Please enter your phone number, digits only'
            : form.phone.length < 10 ? 'Please enter your 10-digit mobile number'
                : 'Please check this number. Indian mobile numbers have 10 digits and start with 6, 7, 8 or 9';
    }
    if (errors.email) problems.email = 'Please enter your full email address, like name@gmail.com';
    if (errors.zip) problems.zip = india ? 'Please enter your 6-digit PIN code' : 'Please enter your postal code';
    if (errors.city) problems.city = 'Please enter your city or district';
    if (errors.state) problems.state = 'Please enter your state';
    if (errors.address) problems.address = 'Please enter your full address: house number, street and area';
    return problems;
};

/** Everything needed for delivery is filled in, so only the payment is left */
export const isReadyToPay = (form: CheckoutForm | null): form is CheckoutForm =>
    !!form && Object.keys(formProblems(form)).length === 0;
