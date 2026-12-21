export interface PhoneContact {
  display: string;
  href: string;
  raw: string;
}

export interface SocialLink {
  id: 'instagram' | 'facebook';
  label: string;
  href: string;
}

export const VENUE_CONFIG = {
  brandName: 'Astafyan Hall & Tavern',
  wordmark: 'Astafyan Hall',
  locationShort: 'Ջրվեժ',
  address: 'Ջրվեժ, 2-րդ թաղամաս, 6/10',
  demoLabel: 'Նախնական ցուցադրական տարբերակ',
  primaryPhone: {
    display: '+374 98 39 11 11',
    href: 'tel:+37498391111',
    raw: '+37498391111',
  } satisfies PhoneContact,
  phones: [
    {
      display: '+374 98 39 11 11',
      href: 'tel:+37498391111',
      raw: '+37498391111',
    },
    {
      display: '+374 41 40 40 32',
      href: 'tel:+37441404032',
      raw: '+37441404032',
    },
  ] satisfies PhoneContact[],
  socials: [
    {
      id: 'instagram',
      label: 'Instagram',
      href: 'https://www.instagram.com/astafyan_hall_restaurant/',
    },
    {
      id: 'facebook',
      label: 'Facebook',
      href: 'https://www.facebook.com/AstafyanHall/',
    },
  ] satisfies SocialLink[],
  navigation: {
    hall: 'Սրահը',
    contact: 'Կապ',
    call: 'Զանգահարել',
    openMenu: 'Բացել մենյուն',
    closeMenu: 'Փակել մենյուն',
  },
  hero: {
    kicker: 'Հանդիսությունների սրահներ · Ջրվեժ',
    title: 'Astafyan Hall',
    subtitle: 'Ընտրեք ձեր միջոցառման սրահը',
    primaryAction: 'Դիտել սրահը',
    secondaryAction: 'Պայմանավորվել այցի համար',
    previousSlide: 'Նախորդ լուսանկարը',
    nextSlide: 'Հաջորդ լուսանկարը',
  },
  intro: {
    heading: 'Տարածք՝ ձեր տոնին համապատասխան',
    description:
      'Ջրվեժում՝ հանդիսությունների սրահներ և բացօթյա ու փակ տաղավարներ։',
    action: 'Պայմանավորվել այցի համար',
  },
  dialog: {
    heading: 'Այցի համար զանգահարեք',
    closeLabel: 'Փակել պատուհանը',
  },
  hallsSection: {
    heading: 'Հանդիսությունների սրահներ',
    capacityValue: '50–600',
    capacityUnit: 'հյուր',
    capacityLabel: 'Ընդհանուր տարողություն',
    editorialNote:
      'Ստորև ներկայացված են հիմնական սրահի տարբեր դիտանկյունները՝ բեմը, կամարաձև պատուհանները, սեղանների սպասքադրումն ու ծաղկային ձևավորումը։',
  },
  pavilionsSection: {
    heading: 'Բացօթյա և փակ տաղավարներ',
    capacityValue: '6–80',
    capacityUnit: 'հյուր',
    capacityLabel: 'Ընդհանուր տարողություն',
    editorialNote:
      'Կանաչապատ այգու միջավայրը՝ փոքր և միջին հավաքների, ինչպես նաև երեկոյան հանդիպումների համար։',
    action: 'Պայմանավորվել այցի համար',
  },
  lightbox: {
    openPhotoHint: 'Բացել ամբողջ էկրանով',
    closeLabel: 'Փակել դիտարկումը',
    previousLabel: 'Նախորդ լուսանկարը',
    nextLabel: 'Հաջորդ լուսանկարը',
    dialogLabel: 'Լուսանկարների դիտարկում',
  },
  model3d: {
    heading: 'Սրահը 3D դիտմամբ',
    subtitle:
      'Ուսումնասիրեք հանդիսությունների սրահի ծավալային մոտավոր կառուցվածքը՝ ընտրելով տեսանկյունները կամ պտտելով մակետը։',
    disclaimerLine1: 'Լուսանկարների հիման վրա ստեղծված մոտավոր մակետ։',
    disclaimerLine2: 'Սեղանների դասավորությունը պայմանական է։',
    launchButton: 'Բացել 3D մակետը',
    launchHint:
      '3D մոդելը բեռնվում է միայն ձեր հարցմամբ՝ էջի արագ բացումն ապահովելու համար։',
    loadingLabel: 'Բեռնվում է 3D մակետը…',
    hideChandelier: 'Թաքցնել ջահը',
    showChandelier: 'Ցույց տալ ջահը',
    resetCamera: 'Վերականգնել տեսքը',
    photoReferenceLabel: 'Իրական լուսանկար',
    interactionHint: 'Քաշեք՝ պտտելու համար · Մոտեցրեք՝ մանրամասների համար',
    webglFallbackNotice:
      'Այս սարքում 3D ցուցադրումը հասանելի չէ։ Ստորև կարող եք դիտել համապատասխան իրական լուսանկարները ըստ տեսանկյունների։',
    viewpoints: {
      overview: {
        label: 'Ընդհանուր տեսք',
        description:
          'Հիմնական սրահի ընդհանուր կառուցվածքը՝ բյուրեղյա ջահերով, կենտրոնական պարահրապարակով և սեղանների շուրջ բաց տարածքով։',
      },
      stage: {
        label: 'Բեմ',
        description:
          'Բարձրացված բեմը՝ մուգ վարագույրներով, մեծ էկրանով և ձայնային սարքավորումների տեղակայմամբ։',
      },
      florals: {
        label: 'Ծաղկային անկյուն',
        description:
          'Սպիտակ ծալքավոր շրջաններով և ոսկեգույն կամարաձև հենակներով հանդիսավոր ծաղկային գոտին։',
      },
      arches: {
        label: 'Կամարներ',
        description:
          'Կլասիկ կամարաձև պատուհանների շարքը, դեկորատիվ սյուներն ու վերին եզրագիծը։',
      },
      top: {
        label: 'Վերևից',
        description:
          'Հատակագծի մոտավոր ընդհանուր դասավորությունը՝ բաց պարահրապարակով և պայմանական սեղաններով։',
      },
    },
  },
  directionsUrl:
    'https://www.google.com/maps/search/?api=1&query=Astafyan+Hall+Jrvezh+Armenia',
  inquiry: {
    heading: 'Պայմանավորվենք այցի մասին',
    subtitle:
      'Լրացրեք հիմնական մանրամասները և պատրաստեք հաղորդագրություն՝ նախքան WhatsApp-ում ուղարկելը։',
    disclaimer:
      'Հարցման ուղարկումը չի հանդիսանում վերջնական ամրագրում։ Այցի և ազատ օրերի հաստատումը կատարվում է մեր աշխատակցի հետ զրույցում։',
    fields: {
      eventType: 'Միջոցառման տեսակը',
      eventTypePlaceholder: 'Ընտրեք միջոցառման տեսակը',
      date: 'Նախընտրելի ամսաթիվ',
      guests: 'Հյուրերի մոտավոր քանակը',
      guestsPlaceholder: 'Օրինակ՝ 180',
      space: 'Սրահ կամ տաղավար',
      message: 'Լրացուցիչ նշում (ըստ ցանկության)',
      messagePlaceholder: 'Ավելացրեք ձեր հարցերը կամ ցանկությունները…',
    },
    eventTypes: [
      'Հարսանիք',
      'Նշանադրություն',
      'Մկրտություն',
      'Ծննդյան տոն',
      'Կորպորատիվ միջոցառում',
      'Այլ միջոցառում',
    ],
    spaceOptions: [
      {
        id: 'hall',
        label: 'Հանդիսությունների սրահ',
        hint: '50–600 հյուր',
        min: 50,
        max: 600,
      },
      {
        id: 'pavilion',
        label: 'Բացօթյա / փակ տաղավար',
        hint: '6–80 հյուր',
        min: 6,
        max: 80,
      },
      {
        id: 'undecided',
        label: 'Դեռ չեմ կողմնորոշվել',
        hint: '6–600 հյուր',
        min: 6,
        max: 600,
      },
    ],
    actions: {
      prepareMessage: 'Պատրաստել հաղորդագրությունը',
      openWhatsApp: 'Բացել WhatsApp-ում',
      copyMessage: 'Պատճենել տեքստը',
      copiedMessage: 'Պատճենված է',
      regenerate: 'Վերականգնել տեքստը',
      directions: 'Բացել երթուղին',
      callNow: 'Զանգահարել',
    },
    preview: {
      heading: 'Հաղորդագրության նախադիտում',
      hint: 'Կարող եք խմբագրել տեքստը նախքան WhatsApp-ը բացելը։ Հաղորդագրությունն ավտոմատ կերպով չի ուղարկվում։',
    },
    location: {
      eyebrow: 'Հասցե և կապ',
      directionsHint: 'Ջրվեժ, 2-րդ թաղամաս, 6/10',
    },
    validation: {
      eventTypeRequired: 'Խնդրում ենք ընտրել միջոցառման տեսակը։',
      dateRequired: 'Խնդրում ենք նշել նախընտրելի ամսաթիվը։',
      datePast: 'Ամսաթիվը չի կարող լինել անցյալում։',
      guestsRequired: 'Խնդրում ենք նշել հյուրերի մոտավոր քանակը։',
      guestsRange: (min: number, max: number) =>
        `Ընտրված տարբերակի համար հյուրերի քանակը պետք է լինի ${min}–${max} միջակայքում։`,
      spaceRequired: 'Խնդրում ենք ընտրել նախընտրելի տարածքը։',
      messageEmpty: 'Հաղորդագրության տեքստը չի կարող դատարկ լինել։',
      messageTooLong: 'Լրացուցիչ նշումը չպետք է գերազանցի 600 նիշը։',
    },
    whatsAppNumber: '37498391111',
  },
} as const;
