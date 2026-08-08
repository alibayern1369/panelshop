export type DemoUser = {
  phone: string;
  firstName: string;
  lastName: string;
};

export type CartItem = {
  id: string;
  name: string;
  variant: string;
  price: number;
  qty: number;
  image: string;
};

export type Address = {
  id: string;
  label: string;
  full: string;
  city: string;
  state: string;
};

export type Order = {
  id: string;
  status: 'processing' | 'completed' | 'cancelled';
  statusLabel: string;
  date: string;
  total: number;
  items: string;
};

export const DEMO_CODE_HINT = '۱۲۳۴۵';

export const SAMPLE_CART: CartItem[] = [
  {
    id: '1',
    name: 'کفش ورزشی کامفی',
    variant: 'مشکی / ۴۲',
    price: 1890000,
    qty: 1,
    image: '',
  },
  {
    id: '2',
    name: 'جوراب ورزشی پک ۳تایی',
    variant: 'خاکستری',
    price: 245000,
    qty: 2,
    image: '',
  },
];

export const SAMPLE_ADDRESSES: Address[] = [
  {
    id: 'a1',
    label: 'خانه',
    full: 'خیابان ولیعصر، کوچه گلستان، پلاک ۱۲، واحد ۳',
    city: 'تهران',
    state: 'تهران',
  },
  {
    id: 'a2',
    label: 'محل کار',
    full: 'سعادت‌آباد، برج آسمان، طبقه ۸',
    city: 'تهران',
    state: 'تهران',
  },
];

export const SAMPLE_ORDERS: Order[] = [
  {
    id: 'PS-1042',
    status: 'processing',
    statusLabel: 'در حال پردازش',
    date: '۱۴۰۴/۰۵/۱۲',
    total: 2135000,
    items: 'کفش ورزشی کامفی × ۱',
  },
  {
    id: 'PS-0988',
    status: 'completed',
    statusLabel: 'تکمیل‌شده',
    date: '۱۴۰۴/۰۴/۲۸',
    total: 890000,
    items: 'کوله پشتی سبک × ۱',
  },
  {
    id: 'PS-0911',
    status: 'cancelled',
    statusLabel: 'لغو‌شده',
    date: '۱۴۰۴/۰۳/۰۵',
    total: 320000,
    items: 'کلاه نقاب‌دار × ۱',
  },
];

export const SHIPPING_METHODS = [
  { id: 'tipax', name: 'تیپاکس', desc: 'ارسال سریع ۱ تا ۲ روز کاری', price: 89000, time: '۱–۲ روز' },
  { id: 'post', name: 'پست پیشتاز', desc: 'سراسری، ۳ تا ۵ روز کاری', price: 45000, time: '۳–۵ روز' },
  { id: 'pickup', name: 'تحویل حضوری', desc: 'از شعبه سعادت‌آباد', price: 0, time: 'همان روز' },
];

export const PAYMENT_METHODS = [
  { id: 'zarinpal', name: 'پرداخت آنلاین (زرین‌پال)', desc: 'کارت‌های شتاب', icon: 'card' },
  { id: 'snapppay', name: 'اسنپ‌پی', desc: '۴ قسط بدون سود', icon: 'card' },
  { id: 'cod', name: 'پرداخت در محل', desc: 'نقدی هنگام تحویل', icon: 'card' },
];

export function formatToman(n: number): string {
  return new Intl.NumberFormat('fa-IR').format(n) + ' تومان';
}

export function cartTotal(items: CartItem[]): number {
  return items.reduce((s, i) => s + i.price * i.qty, 0);
}

const USER_KEY = 'panelshop_demo_user';

export function loadUser(): DemoUser | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? (JSON.parse(raw) as DemoUser) : null;
  } catch {
    return null;
  }
}

export function saveUser(user: DemoUser): void {
  localStorage.setItem(USER_KEY, JSON.stringify(user));
}

export function clearUser(): void {
  localStorage.removeItem(USER_KEY);
}
