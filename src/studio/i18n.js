import { keep, day } from './util.js';
const D = {
  // public site
  h1: ['Your business deserves a close-up', 'შენი საქმე კადრს იმსახურებს'],
  n_hello: ['Contact', 'კონტაქტი'],
  made: ['What we made', 'რა გადავიღეთ'], close: ['Close', 'დახურვა'],
  ani: ['Ani', 'ანი'], megi: ['Megi', 'მეგი'],
  take1: ['Alterbridge University, the PR faculty. That is where we met.', 'ალტერბრიჯის უნივერსიტეტი, PR-ის ფაკულტეტი. იქ გავიცანით ერთმანეთი.'], take2: ['We soon noticed that whatever one of us starts, the other one finishes.', 'მალევე მივხვდით: რასაც ერთი იწყებს, მეორე ასრულებს.'],
  take3: ['So we posted that we were new and would film content for free. People wrote back.', 'დავწერეთ, რომ ახლები ვიყავით და კონტენტს უფასოდ გადავიღებდით. გამოგვეხმაურნენ.'], take4: ['Today we film for clinics, workshops, restaurants, bars, cottages and beauty brands. We both film and we both edit.', 'დღეს კლინიკებს, სახელოსნოებს, რესტორნებს, ბარებს, კოტეჯებსა და ბიუთი ბრენდებს ვუღებთ. ორივე ვიღებთ, ორივე ვამონტაჟებთ.'],
  shoot: ['Shoot', 'გადაღება'], meeting: ['Talk first', 'ჯერ ვილაპარაკოთ'], time: ['Time', 'დრო'],
  paid: ['Paid', 'ანაზღაურებით'], exchange: ['Exchange', 'ბარტერით'], open: ['Not agreed yet', 'შესათანხმებელია'], need: ['Required', 'შეავსე'],
  remove: ['Remove', 'წაშლა'], f_city: ['City', 'ქალაქი'],
  studio: ['Studio', 'სტუდია'], prev_m: ['Previous month', 'წინა თვე'], next_m: ['Next month', 'შემდეგი თვე'],
  is_raw: ['This is the raw frame', 'ეს ნედლი კადრია'], not_raw: ['Not raw', 'აღარ არის ნედლი'], raw: ['raw', 'ნედლი'], raw_p: ['To show before and after, add the untouched frame of the cover and mark it as raw.', 'მონტაჟამდე და მონტაჟის შემდეგ რომ აჩვენო, დაამატე გარეკანის დაუმუშავებელი კადრი და მონიშნე, რომ ნედლია.'], take: ['Part', 'ნაწილი'],
  // studio
  who_t: ['Who’s working today?', 'ვინ მუშაობს დღეს?'], who_p: ['You’ll see your own tasks first. You can switch any time.', 'ჯერ შენს საქმეებს დაინახავ. გადართვა ნებისმიერ დროს შეგიძლია.'], switch: ['Switch', 'გადართვა'],
  mine: ['Your tasks', 'შენი საქმეები'], mine_none: ['Nothing on your list today.', 'დღეს საქმე არ გაქვს.'], t_film: ['Film', 'გადაღება'], t_edit: ['Edit', 'მონტაჟი'], due: ['due {d}', 'ვადა: {d}'], late: ['late', 'დაგვიანებულია'], mark: ['Done', 'დასრულდა'],
  crew: ['Who does what', 'ვინ რას აკეთებს'], filming: ['Who films', 'ვინ იღებს'], editing: ['Who edits', 'ვინ ამონტაჟებს'], edit_due: ['Edit ready by', 'მონტაჟის ვადა'], apps: ['Apps', 'აპლიკაციები'], stage: ['Stage', 'ეტაპი'], g_plan: ['Planned', 'დაგეგმილი'], g_edit: ['Editing', 'მონტაჟი'], g_review: ['Client review', 'კლიენტთან'], g_posted: ['Posted', 'გამოქვეყნდა'],
  split_t: ['Dividing the money', 'თანხის განაწილება'], costs: ['Costs in ₾', 'ხარჯი ₾'], share_l: ['Ani’s share: {a}%. Megi’s share: {m}%', 'ანის წილი: {a}%. მეგის წილი: {m}%'], after: ['After costs {n}', 'ხარჯის შემდეგ {n}'], got_paid: ['Client has paid', 'კლიენტმა გადაიხადა'], due_you: ['Still to be paid', 'ჯერ არ გადაუხდიათ'],
  field: ['Field', 'სფერო'], field_p: ['The field sets the colour, layout and picture of the page.', 'სფერო განსაზღვრავს გვერდის ფერს, წყობასა და სურათს.'], made_l: ['What you made, separated by commas', 'რა გადაიღეთ (მძიმით გამოყავი)'], made_ph: ['3 reels, 10 photos', '3 ვიდეო, 10 ფოტო'], media: ['Photos and videos', 'ფოტოები და ვიდეოები'], media_p: ['Vertical MP4 works best, up to 50 MB. The first one is the cover.', 'საუკეთესოა ვერტიკალური MP4, 50 მბ-მდე. პირველი ფაილი გარეკანია.'], add_media: ['Add files', 'ფაილების დამატება'], cover: ['Make cover', 'გარეკანად დაყენება'], preview: ['Preview', 'როგორ გამოჩნდება'], shelf: ['What plays on the site', 'რა ჩანს საიტზე'], shelf_p: ['One screen for every kind of business. Choose which work plays in the phone, change the order, or switch a category off.', 'ყველა სფეროს თავისი ეკრანი აქვს. აირჩიე, რომელი ნამუშევარი ჩანდეს ტელეფონში, შეცვალე რიგი ან გამორთე სფერო.'], shelf_idea: ['No work here yet, so the site shows an idea with stock photos.', 'ნამუშევარი ჯერ არ არის, ამიტომ საიტზე იდეა ჩანს, სტოკ ფოტოებით.'], shelf_empty: ['Empty, so it is not shown.', 'ცარიელია, ამიტომ საიტზე არ ჩანს.'], plays: ['plays in the phone', 'რა ჩანს ტელეფონში'], add_here: ['Add video or photos', 'ვიდეოს ან ფოტოს დამატება'], all_proj: ['All projects', 'ყველა ნამუშევარი'],
  add_proj: ['Add a project', 'პროექტის დამატება'], proj_p: ['Upload your videos and photos, and the site designs the page.', 'ატვირთე ვიდეო ან ფოტო, დანარჩენს საიტი თვითონ მოაწყობს.'], proj_none: ['Your projects will be listed here.', 'აქ შენი ნამუშევრები გამოჩნდება.'], publish: ['Show on the site', 'საიტზე ჩვენება'],
  story_l: ['Your story', 'თქვენი ისტორია'],
  st_local: ['Saved only in this browser until Supabase is connected.', 'სანამ Supabase არ არის მიერთებული, ყველაფერი მხოლოდ ამ ბრაუზერში ინახება.'], view_site: ['View site', 'საიტის ნახვა'],
  signin_t: ['Your studio', 'შენი სტუდია'], email: ['Email', 'ელფოსტა'], password: ['Password', 'პაროლი'], signin: ['Sign in', 'შესვლა'], signout: ['Sign out', 'გასვლა'], bad_login: ['Email or password is not right.', 'ელფოსტა ან პაროლი არასწორია.'], not_owner: ['This account has no access to the studio.', 'ამ ანგარიშს სტუდიაზე წვდომა არ აქვს.'],
  nav_cal: ['Calendar', 'კალენდარი'], nav_pins: ['Projects', 'პროექტები'], nav_money: ['Money', 'თანხები'], nav_site: ['Site', 'საიტი'],
  ns_today: ['Today', 'დღეს'], ns_cal: ['Calendar', 'კალენდარი'], ns_pins: ['Projects', 'პროექტები'], ns_money: ['Money', 'თანხები'], ns_site: ['Site', 'საიტი'],
  hello: ['Good morning', 'დილა მშვიდობისა'], hello2: ['Good afternoon', 'გამარჯობა'], hello3: ['Good evening', 'საღამო მშვიდობისა'],
  next_up: ['Next up', 'შემდეგი'], in_days: ['in {n} days', '{n} დღეში'], tomorrow: ['tomorrow', 'ხვალ'], is_today: ['today', 'დღეს'], nothing_next: ['Nothing planned. Add a shoot or block a day off in the calendar.', 'არაფერია დაგეგმილი. დაამატე გადაღება ან მონიშნე დასვენების დღე კალენდარში.'],
  nothing_list: ['Open it to add notes or a shot list.', 'გახსენი და დაამატე შენიშვნები ან კადრების სია.'],
  week: ['Coming up', 'უახლოესი გეგმები'], open_sheet: ['Open shoot sheet', 'გადაღების გეგმა'],
  copy: ['Copy', 'კოპირება'],
  add_shoot: ['Add shoot', 'გადაღების დამატება'], add_meet: ['Add meeting', 'შეხვედრის დამატება'], day_off: ['Block this day', 'დღის დაბლოკვა'], day_on: ['Unblock this day', 'დღის გახსნა'], blocked: ['Day off', 'დასვენება'], free_day: ['Nothing on this day.', 'ამ დღეს არაფერია დაგეგმილი.'],
  k_shoot: ['Shoot', 'გადაღება'], k_meeting: ['Meeting', 'შეხვედრა'], title: ['Title', 'სათაური'], date: ['Date', 'თარიღი'], start: ['Start', 'დაწყება'], end: ['End', 'დასრულება'], address: ['Address', 'მისამართი'], contact: ['Contact person', 'საკონტაქტო პირი'], status: ['Status', 'სტატუსი'],
  planned: ['Planned', 'დაგეგმილი'], confirmed: ['Confirmed', 'დადასტურებული'], done: ['Done', 'დასრულებული'], cancelled: ['Cancelled', 'გაუქმებული'],
  shots: ['Shot list', 'კადრების სია'], gear: ['Gear', 'ტექნიკა'], add_item: ['Add and press Enter', 'ჩაწერე და დააჭირე Enter-ს'], deliver: ['What they receive', 'რას მიიღებენ'], notes: ['Notes', 'შენიშვნები'], deal: ['Deal', 'პირობა'], value: ['Value in ₾', 'ღირებულება ₾'],
  map: ['Open map', 'რუკა'], gcal: ['Add to Google Calendar', 'Google კალენდარში დამატება'], save_b: ['Save', 'შენახვა'], saved_b: ['Saved', 'შენახულია'], del: ['Delete', 'წაშლა'], del_sure: ['Delete for good?', 'სამუდამოდ წაიშალოს?'], cancel: ['Cancel', 'გაუქმება'], save_fail: ['Not saved. Check your connection and try again.', 'ვერ შეინახა. შეამოწმე ინტერნეტი და სცადე თავიდან.'],
  file: ['Video or photo', 'ვიდეო ან ფოტო'], uploading: ['Uploading…', 'იტვირთება…'], bad_file: ['This file could not be read. Use MP4, JPG or PNG.', 'ფაილი ვერ წავიკითხე. გამოიყენე MP4, JPG ან PNG.'], big_file: ['This file is over 50 MB. Export a smaller version.', 'ფაილი 50 მბ-ზე დიდია. შეინახე უფრო მცირე ვერსია.'], prev_video: ['Without Supabase only the cover of a video is kept.', 'Supabase-ის გარეშე ვიდეოდან მხოლოდ გარეკანი შეინახება.'],
  where: ['Place', 'ადგილი'], story: ['The story in a line or two', 'ამბავი ერთ-ორ წინადადებაში'], link: ['Link to the post', 'პოსტის ბმული'], hidden: ['Hidden', 'დამალული'], earlier: ['Move earlier', 'წინ გადატანა'], later: ['Move later', 'უკან გადატანა'], bad_link: ['Use a full link that starts with https://', 'ჩასვი სრული ბმული, რომელიც იწყება https://-ით'],
  money_p: ['Counts shoots and meetings that are confirmed or done.', 'ითვლება დადასტურებული და დასრულებული შეხვედრები და გადაღებები.'], m_ex: ['Exchange value', 'ბარტერის ღირებულება'], m_none: ['No confirmed work in {y} yet.', '{y} წელს დადასტურებული სამუშაო ჯერ არ არის.'],
  site_p: ['Change the words and details on your site. Empty text fields use the built-in wording.', 'შეცვალე საიტის ტექსტი და დეტალები. ცარიელი ველის ნაცვლად ჩაშენებული ტექსტი გამოჩნდება.'], sname: ['Name on the site', 'სახელი საიტზე'], in_ka: ['Georgian', 'ქართულად'], in_en: ['English', 'ინგლისურად'],
};
export let lang = keep.get('cp-lang', null) || 'ka';
export function setLang(l) { lang = l; keep.set('cp-lang', l); document.documentElement.lang = l; }
document.documentElement.lang = lang;
export const t = (k, v, l = lang) => { let s = D[k]?.[l === 'ka' ? 1 : 0] ?? k; if (v) for (const a in v) s = s.replace(`{${a}}`, v[a]); return s; };
const KM = 'იანვარი თებერვალი მარტი აპრილი მაისი ივნისი ივლისი აგვისტო სექტემბერი ოქტომბერი ნოემბერი დეკემბერი'.split(' ');
const EM = 'January February March April May June July August September October November December'.split(' ');
const KD = 'კვირა ორშაბათი სამშაბათი ოთხშაბათი ხუთშაბათი პარასკევი შაბათი'.split(' '), ED = 'Sunday Monday Tuesday Wednesday Thursday Friday Saturday'.split(' ');
const KS = 'კვ ორ სამ ოთხ ხუთ პარ შაბ'.split(' '), ES = 'Sun Mon Tue Wed Thu Fri Sat'.split(' ');
export const month = (i, l = lang) => (l === 'ka' ? KM : EM)[i];
export const wd = (i, short, l = lang) => (l === 'ka' ? (short ? KS : KD) : (short ? ES : ED))[i];
export const nice = (s, l = lang) => { const d = day(s); return `${wd(d.getDay(), false, l)}, ${d.getDate()} ${month(d.getMonth(), l)}`; };
export const brief = (s, l = lang) => { const d = day(s); return `${d.getDate()} ${month(d.getMonth(), l)}`; };
