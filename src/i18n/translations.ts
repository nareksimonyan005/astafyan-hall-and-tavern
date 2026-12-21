import {
  type GalleryFilterId,
  type ImageAssetKey,
} from '../config/ImageManifest';
import {
  type CameraModeId,
  type HotspotId,
} from '../components/three/viewpoints';

export type Language = 'hy' | 'en' | 'ru';

export type EventTypeId =
  | 'wedding'
  | 'engagement'
  | 'baptism'
  | 'birthday'
  | 'corporate'
  | 'other';

export type SpaceOptionId = 'hall' | 'pavilion' | 'undecided';

export const SUPPORTED_LANGUAGES: { code: Language; label: string; ariaLabel: string }[] = [
  { code: 'hy', label: 'HY', ariaLabel: 'Հայերեն' },
  { code: 'en', label: 'EN', ariaLabel: 'English' },
  { code: 'ru', label: 'RU', ariaLabel: 'Русский' },
];

export interface TranslationDictionary {
  meta: {
    title: string;
    description: string;
  };
  address: string;
  demoLabel: string;
  navigation: {
    ariaLabel: string;
    mobileDrawerLabel: string;
    mobileLinksLabel: string;
    languageSwitcherLabel: string;
    halls: string;
    tour3d: string;
    pavilions: string;
    gallery: string;
    contact: string;
    planVisit: string;
    openMenu: string;
    closeMenu: string;
  };
  hero: {
    subtitle: string;
    description: string;
    primaryAction: string;
    secondaryAction: string;
    previousSlide: string;
    nextSlide: string;
    controlsLabel: string;
  };
  infoStrip: {
    ariaLabel: string;
    hallsLabel: string;
    hallsValue: string;
    pavilionsLabel: string;
    pavilionsValue: string;
    locationLabel: string;
    locationValue: string;
  };
  intro: {
    heading: string;
    description: string;
    action: string;
  };
  dialog: {
    heading: string;
    closeLabel: string;
  };
  hallsSection: {
    heading: string;
    capacityValue: string;
    capacityUnit: string;
    capacityLabel: string;
    editorialNote: string;
    viewPhotosAction: string;
    inquireAction: string;
  };
  pavilionsSection: {
    heading: string;
    capacityValue: string;
    capacityUnit: string;
    capacityLabel: string;
    editorialNote: string;
    action: string;
  };
  gallerySection: {
    heading: string;
    subtitle: string;
    filterAriaLabel: string;
    filters: Record<GalleryFilterId, string>;
    viewAllAction: string;
    showLessAction: string;
    photoCountLabel: (shown: number, total: number) => string;
  };
  mobileBar: {
    ariaLabel: string;
    call: string;
    tour3d: string;
    arrangeVisit: string;
  };
  lightbox: {
    openPhotoHint: string;
    closeLabel: string;
    previousLabel: string;
    nextLabel: string;
    dialogLabel: string;
  };
  model3d: {
    heading: string;
    subtitle: string;
    canvasAriaLabel: string;
    modesGroupLabel: string;
    hotspotsGroupLabel: string;
    disclaimerLine1: string;
    disclaimerLine2: string;
    launchButton: string;
    launchHint: string;
    loadingLabel: string;
    zoomIn: string;
    zoomOut: string;
    resetCamera: string;
    enterFullscreen: string;
    exitFullscreen: string;
    showHotspots: string;
    hideHotspots: string;
    showRoof: string;
    hideRoof: string;
    photoReferenceLabel: string;
    closePhotoLabel: string;
    interactionHint: string;
    webglFallbackNotice: string;
    cameraModes: Record<CameraModeId, string>;
    lightingModesGroupLabel: string;
    lightingModes: {
      day: string;
      evening: string;
    };
    lightingSimulationNote: string;
    hotspots: Record<HotspotId, { label: string; description: string }>;
  };
  inquiry: {
    heading: string;
    subtitle: string;
    disclaimer: string;
    fields: {
      eventType: string;
      eventTypePlaceholder: string;
      date: string;
      dateFlexible: string;
      dateFlexibleHint: string;
      requestAvailability: string;
      requestAvailabilityHint: string;
      guests: string;
      guestsPlaceholder: string;
      space: string;
      message: string;
      messagePlaceholder: string;
    };
    eventTypes: { id: EventTypeId; label: string }[];
    spaceOptions: {
      id: SpaceOptionId;
      label: string;
      hint: string;
      min: number;
      max: number;
    }[];
    actions: {
      prepareMessage: string;
      openWhatsApp: string;
      copyMessage: string;
      copiedMessage: string;
      regenerate: string;
      directions: string;
      callNow: string;
    };
    preview: {
      heading: string;
      hint: string;
      editedBadge: string;
      confirmExternalLabel: string;
      confirmExternalError: string;
    };
    location: {
      eyebrow: string;
    };
    validation: {
      eventTypeRequired: string;
      dateRequired: string;
      datePast: string;
      guestsRequired: string;
      guestsRange: (min: number, max: number) => string;
      spaceRequired: string;
      messageEmpty: string;
      messageTooLong: string;
    };
    messageTemplate: {
      greeting: string;
      greetingAvailability: string;
      eventType: string;
      date: string;
      dateFlexibleOnly: string;
      dateFlexibleSuffix: string;
      guests: string;
      space: string;
      availabilityLine: string;
      note: string;
      closing: string;
    };
  };
  contact: {
    phoneLabel: string;
    socialLabel: string;
  };
  media: Record<
    ImageAssetKey,
    {
      alt: string;
      caption: string;
      roleLabel: string;
    }
  >;
  setupDrawer: {
    heading: string;
    closeLabel: string;
    description: (count: number) => string;
    statusLocal: string;
    statusBundled: string;
    dropHint: string;
    chooseFiles: string;
    resetOriginals: string;
    close: string;
    feedbackUnmatched: (names: string) => string;
    feedbackPartial: (imported: number, skipped: string) => string;
    feedbackSaved: (count: number) => string;
    feedbackReset: string;
  };
}

export const TRANSLATIONS: Record<Language, TranslationDictionary> = {
  hy: {
    meta: {
      title: 'Astafyan Hall & Tavern — Հանդիսությունների սրահներ, Ջրվեժ',
      description:
        'Astafyan Hall & Tavern — հանդիսությունների սրահներ և բացօթյա ու փակ տաղավարներ Ջրվեժում։',
    },
    address: 'Ջրվեժ, 2-րդ թաղամաս, 6/10',
    demoLabel: 'Ոչ պաշտոնական ցուցադրական տարբերակ',
    navigation: {
      ariaLabel: 'Հիմնական նավիգացիա',
      mobileDrawerLabel: 'Բջջային նավիգացիա',
      mobileLinksLabel: 'Բջջային հղումներ',
      languageSwitcherLabel: 'Ընտրել լեզուն',
      halls: 'Սրահներ',
      tour3d: '3D շրջայց',
      pavilions: 'Տաղավարներ',
      gallery: 'Պատկերասրահ',
      contact: 'Կապ',
      planVisit: 'Ամրագրել այցելություն',
      openMenu: 'Բացել մենյուն',
      closeMenu: 'Փակել մենյուն',
    },
    hero: {
      subtitle: 'Ձեր կյանքի կարևոր իրադարձությունների համար',
      description: 'Հանդիսությունների սրահներ և տաղավարներ՝ Ջրվեժում։',
      primaryAction: 'Բացահայտեք սրահը 3D-ով',
      secondaryAction: 'Ամրագրել այցելություն',
      previousSlide: 'Նախորդ լուսանկարը',
      nextSlide: 'Հաջորդ լուսանկարը',
      controlsLabel: 'Լուսանկարների կառավարում',
    },
    infoStrip: {
      ariaLabel: 'Հիմնական տեղեկություններ',
      hallsLabel: 'Հանդիսությունների սրահներ',
      hallsValue: '50–600 հյուր',
      pavilionsLabel: 'Տաղավարներ',
      pavilionsValue: '6–80 հյուր',
      locationLabel: 'Գտնվելու վայր',
      locationValue: 'Ջրվեժ',
    },
    intro: {
      heading: 'Տարածք՝ ձեր տոնին համապատասխան',
      description:
        'Ընտրեք ձեր միջոցառման ձևաչափին համահունչ միջավայր՝ լայնարձակ հանդիսությունների սրահի կամ կանաչապատ տաղավարների միջև։',
      action: 'Զանգահարել այցի համար',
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
        'Բյուրեղյա ջահերով, կամարաձև պատուհաններով, ընդարձակ պարահրապարակով, բեմով և ծաղկային գոտով միջավայր՝ մեծ ու միջին հանդիսությունների համար։',
      viewPhotosAction: 'Դիտել լուսանկարները',
      inquireAction: 'Հարցում սրահի վերաբերյալ',
    },
    pavilionsSection: {
      heading: 'Բացօթյա և փակ տաղավարներ',
      capacityValue: '6–80',
      capacityUnit: 'հյուր',
      capacityLabel: 'Ընդհանուր տարողություն',
      editorialNote:
        'Կանաչապատ այգու միջավայրը՝ փոքր և միջին հավաքների, ինչպես նաև երեկոյան հանդիպումների համար։',
      action: 'Ամրագրել այցելություն',
    },
    gallerySection: {
      heading: 'Պատկերասրահ',
      subtitle:
        'Հիմնական սրահի դիտանկյունները, սեղանների ձևավորումը, դեկորներն ու այգու տաղավարը։',
      filterAriaLabel: 'Ֆիլտրել պատկերասրահը',
      filters: {
        all: 'Բոլորը',
        ballroom: 'Հանդիսությունների սրահ',
        stage: 'Բեմ և պարահրապարակ',
        tables: 'Սեղանների ձևավորում',
        decorations: 'Դեկորներ',
        pavilions: 'Տաղավարներ',
      },
      viewAllAction: 'Դիտել բոլոր լուսանկարները',
      showLessAction: 'Ցույց տալ ավելի քիչ',
      photoCountLabel: (shown, total) => `${shown} / ${total}`,
    },
    mobileBar: {
      ariaLabel: 'Արագ գործողություններ',
      call: 'Զանգել',
      tour3d: '3D դիտում',
      arrangeVisit: 'Ամրագրել այցելություն',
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
        'Ուսումնասիրեք հանդիսությունների սրահի մոտավոր տարածական կառուցվածքը՝ փոխելով դիտման ռեժիմները կամ ընտրելով հիմնական կետերը։',
      canvasAriaLabel: 'Astafyan Hall 3D ինտերակտիվ մակետ',
      modesGroupLabel: 'Տեսախցիկի ռեժիմներ',
      hotspotsGroupLabel: 'Սրահի հիմնական կետեր',
      disclaimerLine1: 'Լուսանկարների հիման վրա ստեղծված մոտավոր մակետ։',
      disclaimerLine2: 'Չափերն ու սեղանների դասավորությունը պայմանական են։',
      launchButton: 'Բացել 3D մակետը',
      launchHint:
        '3D մոդելը բեռնվում է միայն ձեր հարցմամբ՝ էջի արագ բացումն ապահովելու համար։',
      loadingLabel: 'Պատրաստվում է 3D դիտարկումը…',
      zoomIn: 'Մոտեցնել',
      zoomOut: 'Հեռացնել',
      resetCamera: 'Վերականգնել տեսքը',
      enterFullscreen: 'Ամբողջ էկրան',
      exitFullscreen: 'Դուրս գալ ամբողջ էկրանից',
      showHotspots: 'Ցույց տալ կետերը',
      hideHotspots: 'Թաքցնել կետերը',
      showRoof: 'Ցույց տալ տանիքը',
      hideRoof: 'Թաքցնել տանիքը',
      photoReferenceLabel: 'Իրական լուսանկար',
      closePhotoLabel: 'Փակել լուսանկարը',
      interactionHint: 'Քաշեք՝ պտտելու · Մոտեցրեք՝ մանրամասների համար',
      webglFallbackNotice:
        'Այս սարքում 3D ցուցադրումը հասանելի չէ։ Ստորև կարող եք դիտել համապատասխան իրական լուսանկարները ըստ գոտիների։',
      cameraModes: {
        isometric: 'Իզոմետրիկ տեսք',
        interior: 'Ներքին տեսք',
        floorplan: 'Հատակագիծ',
      },
      lightingModesGroupLabel: 'Լուսավորության ռեժիմներ',
      lightingModes: {
        day: 'Ցերեկային',
        evening: 'Երեկոյան',
      },
      lightingSimulationNote:
        'Լուսավորության ռեժիմները ցուցադրական են և չեն ներկայացնում սրահի հաստատագրված կարգավորումները։',
      hotspots: {
        stage: {
          label: 'Բեմ',
          description:
            'Բարձրացված բեմը՝ մուգ վարագույրներով, LED էկրանով և կողային ապակեպատ դեկորով։',
        },
        dancefloor: {
          label: 'Պարահրապարակ',
          description:
            'Կենտրոնական մուգ մարմարե պարահրապարակը՝ լուսային անդրադարձներով և բաց շրջանով։',
        },
        chandeliers: {
          label: 'Ջահեր',
          description:
            'Մուգ շրջանաձև առաստաղը, մեծ բյուրեղյա ջահը և կողային օժանդակ ջահերը՝ շրջանաձև ֆերմայով։',
        },
        tables: {
          label: 'Սեղաններ',
          description:
            'Կլոր հանդիսությունների սեղաններ՝ սպիտակ սփռոցներով, ոսկեգույն աթոռներով և սպասքադրմամբ։',
        },
        florals: {
          label: 'Ծաղկային ձևավորում',
          description:
            'Սպիտակ ծալքավոր շրջաններով և ոսկեգույն կամարաձև հենակներով ծաղկային գոտին։',
        },
      },
    },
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
        dateFlexible: 'Ամսաթիվը դեռ վերջնական չէ',
        dateFlexibleHint: 'Կարող եք թողնել ամսաթիվը դատարկ կամ նշել մոտավոր օր',
        requestAvailability: 'Ցանկանում եմ տեղեկանալ ազատ օրերի մասին',
        requestAvailabilityHint: 'Հարցումը ավտոմատ կերպով ամրագրում չի կատարում',
        guests: 'Հյուրերի մոտավոր քանակը',
        guestsPlaceholder: 'Օրինակ՝ 180',
        space: 'Սրահ կամ տաղավար',
        message: 'Լրացուցիչ նշում (ըստ ցանկության)',
        messagePlaceholder: 'Ավելացրեք ձեր հարցերը կամ ցանկությունները…',
      },
      eventTypes: [
        { id: 'wedding', label: 'Հարսանիք' },
        { id: 'engagement', label: 'Նշանադրություն' },
        { id: 'baptism', label: 'Մկրտություն' },
        { id: 'birthday', label: 'Ծննդյան տոն' },
        { id: 'corporate', label: 'Կորպորատիվ միջոցառում' },
        { id: 'other', label: 'Այլ միջոցառում' },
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
        editedBadge: 'Խմբագրված է ձեռքով',
        confirmExternalLabel:
          'Հաստատում եմ, որ բացվելու է WhatsApp արտաքին հավելվածը, և այս հարցումը չի հանդիսանում ամրագրման հաստատում։',
        confirmExternalError:
          'Խնդրում ենք հաստատել նախքան WhatsApp-ը բացելը։',
      },
      location: {
        eyebrow: 'Հասցե և կապ',
      },
      validation: {
        eventTypeRequired: 'Խնդրում ենք ընտրել միջոցառման տեսակը։',
        dateRequired: 'Խնդրում ենք նշել նախընտրելի ամսաթիվը կամ ընտրել «ճկուն» տարբերակը։',
        datePast: 'Ամսաթիվը չի կարող լինել անցյալում։',
        guestsRequired: 'Խնդրում ենք նշել հյուրերի մոտավոր քանակը։',
        guestsRange: (min, max) =>
          `Ընտրված տարբերակի համար հյուրերի քանակը պետք է լինի ${min}–${max} միջակայքում։`,
        spaceRequired: 'Խնդրում ենք ընտրել նախընտրելի տարածքը։',
        messageEmpty: 'Հաղորդագրության տեքստը չի կարող դատարկ լինել։',
        messageTooLong: 'Լրացուցիչ նշումը չպետք է գերազանցի 600 նիշը։',
      },
      messageTemplate: {
        greeting:
          'Բարև Ձեզ։ Կցանկանայի պայմանավորվել այցի մասին Astafyan Hall & Tavern։',
        greetingAvailability:
          'Բարև Ձեզ։ Կցանկանայի ճշտել ազատ ամսաթիվը և պայմանավորվել այցի մասին Astafyan Hall & Tavern։',
        eventType: 'Միջոցառման տեսակը՝',
        date: 'Նախընտրելի ամսաթիվ՝',
        dateFlexibleOnly: 'ճկուն (կքննարկենք հասանելի տարբերակները)',
        dateFlexibleSuffix: '(ճկուն է)',
        guests: 'Հյուրերի մոտավոր քանակը՝',
        space: 'Նախընտրելի տարածք՝',
        availabilityLine: 'Հարցում՝ խնդրում եմ տեղեկացնել նշված կամ մոտակա ազատ օրերի մասին։',
        note: 'Լրացուցիչ նշում՝',
        closing:
          'Խնդրում եմ կապ հաստատել այցի մանրամասները և ազատ օրերը ճշտելու համար։',
      },
    },
    contact: {
      phoneLabel: 'Հեռախոս',
      socialLabel: 'Սոցիալական էջեր',
    },
    media: {
      hall: {
        alt: 'Astafyan Hall հանդիսությունների սրահի ընդհանուր տեսքը՝ բյուրեղյա ջահով, կամարաձև պատուհաններով, մարմարե հատակով և սպիտակ ծաղկային ձևավորմամբ։',
        caption: 'Սրահի ընդհանուր տեսք',
        roleLabel: 'Սրահի ընդհանուր տեսք',
      },
      emblem: {
        alt: 'Astafyan Hall & Tavern պաշտոնական զինանշանը՝ մուգ շագանակագույն ֆոնի վրա ոսկեգույն թագով և երկու առյուծով։',
        caption: 'Պաշտոնական զինանշան',
        roleLabel: 'Պաշտոնական տարբերանշան (էմբլեմ)',
      },
      florals: {
        alt: 'Astafyan Hall սրահի ծաղկային ձևավորումը՝ ոսկեգույն կամարաձև հենակներով, սպիտակ ծաղկաշղթաներով և պարահրապարակի տեսարանով։',
        caption: 'Ծաղկային կամարներով դիտանկյուն',
        roleLabel: 'Ծաղկային կամարներով դիտանկյուն',
      },
      tables: {
        alt: 'Astafyan Hall հանդիսությունների սրահի սեղանների ձևավորումը՝ սպիտակ ու ոսկեգույն աթոռներով, բարձր ծաղկային կոմպոզիցիաներով և բյուրեղյա ջահերով։',
        caption: 'Սեղանների ձևավորում',
        roleLabel: 'Սեղանների ձևավորում',
      },
      stage: {
        alt: 'Astafyan Hall սրահի բեմն ու պարահրապարակը՝ մեծ էկրանով, վարագուրապատ պատուհաններով, շրջանաձև առաստաղով և մարմարե հատակով։',
        caption: 'Բեմ և պարահրապարակ',
        roleLabel: 'Բեմ և պարահրապարակ',
      },
      arches: {
        alt: 'Սրահի ճարտարապետական դետալները՝ դեկորատիվ սյուներով կամարաձև պատուհաններ, բյուրեղյա ջահեր և լուսավորված մարմարե պարահրապարակ։',
        caption: 'Ճարտարապետական դետալներ',
        roleLabel: 'Ճարտարապետական դետալներ',
      },
      backdrop: {
        alt: 'Սպիտակ ծալքավոր և ծաղկային ձևավորմամբ լուսանկարչական գոտի՝ ոսկեգույն հենակներով և մոմերով։',
        caption: 'Ծաղկային ձևավորում',
        roleLabel: 'Ծաղկային ձևավորում',
      },
      terrace: {
        alt: 'Այգու միջավայրը տաղավարում՝ կանաչ ուռենիների ստվերի տակ քարե պատի դիմաց բացվող տեսարան և սպասքադրված սեղան հայկական հյուրասիրությամբ։',
        caption: 'Այգու միջավայր',
        roleLabel: 'Այգու միջավայր',
      },
      exterior: {
        alt: 'Astafyan Hall համալիրի լուսավորված ճակատային տեսքը երեկոյան՝ մուգ կապույտ երկնքի և լուսնի ֆոնի վրա։',
        caption: 'Ճակատային տեսքը երեկոյան',
        roleLabel: 'Ճակատային տեսքը երեկոյան',
      },
    },
    setupDrawer: {
      heading: 'Լուսանկարների տեղական ներմուծում',
      closeLabel: 'Փակել կարգավորումները',
      description: (count) =>
        `Բոլոր ${count} բնօրինակ լուսանկարներն արդեն ներառված են նախագծում։ Անհրաժեշտության դեպքում կարող եք տեղական կարգով փոխարինել դրանք նույն անուններով ֆայլերով (IndexedDB):`,
      statusLocal: 'Տեղական',
      statusBundled: 'Ներառված',
      dropHint: 'Քաշեք JPG / WebP ֆայլերը այստեղ կամ ընտրեք սարքից',
      chooseFiles: 'Ընտրել ֆայլեր',
      resetOriginals: 'Վերականգնել բնօրինակները',
      close: 'Փակել',
      feedbackUnmatched: (names) =>
        `Անհամապատասխան ֆայլեր՝ ${names}։ Օգտագործեք manifest-ում նշված ճշգրիտ JPG/WebP ֆայլի անունները։`,
      feedbackPartial: (imported, skipped) =>
        `Պահպանված են ${imported} ֆայլեր։ Բաց են թողնվել՝ ${skipped}։`,
      feedbackSaved: (count) =>
        `Տեղական լուսանկարները պահպանված են (${count})։`,
      feedbackReset:
        'Վերականգնված են նախագծում ներառված բնօրինակ լուսանկարները։',
    },
  },

  en: {
    meta: {
      title: 'Astafyan Hall & Tavern — Event Halls & Pavilions, Jrvezh',
      description:
        'Astafyan Hall & Tavern — event halls and outdoor & indoor pavilions in Jrvezh, Armenia.',
    },
    address: 'Jrvezh, 2nd District, 6/10',
    demoLabel: 'Unofficial demonstration concept',
    navigation: {
      ariaLabel: 'Primary navigation',
      mobileDrawerLabel: 'Mobile navigation',
      mobileLinksLabel: 'Mobile links',
      languageSwitcherLabel: 'Select language',
      halls: 'Halls',
      tour3d: '3D Tour',
      pavilions: 'Pavilions',
      gallery: 'Gallery',
      contact: 'Contact',
      planVisit: 'Plan a Visit',
      openMenu: 'Open menu',
      closeMenu: 'Close menu',
    },
    hero: {
      subtitle: 'For the milestone celebrations of your life',
      description: 'Event halls and pavilions in Jrvezh.',
      primaryAction: 'Explore the Hall in 3D',
      secondaryAction: 'Arrange a Visit',
      previousSlide: 'Previous photograph',
      nextSlide: 'Next photograph',
      controlsLabel: 'Photograph controls',
    },
    infoStrip: {
      ariaLabel: 'Essential venue information',
      hallsLabel: 'Event halls',
      hallsValue: '50–600 guests',
      pavilionsLabel: 'Pavilions',
      pavilionsValue: '6–80 guests',
      locationLabel: 'Location',
      locationValue: 'Jrvezh',
    },
    intro: {
      heading: 'A space tailored to your celebration',
      description:
        'Choose a setting aligned with your gathering — from the expansive main event hall to landscaped outdoor and enclosed pavilions.',
      action: 'Call to arrange a visit',
    },
    dialog: {
      heading: 'Call to arrange a visit',
      closeLabel: 'Close dialog',
    },
    hallsSection: {
      heading: 'Event Halls',
      capacityValue: '50–600',
      capacityUnit: 'guests',
      capacityLabel: 'Overall capacity',
      editorialNote:
        'Featuring crystal chandeliers, classical arched windows, a spacious central dance floor, raised stage, and ceremonial floral area for grand and mid-sized gatherings.',
      viewPhotosAction: 'View photographs',
      inquireAction: 'Inquire about the hall',
    },
    pavilionsSection: {
      heading: 'Outdoor & Indoor Pavilions',
      capacityValue: '6–80',
      capacityUnit: 'guests',
      capacityLabel: 'Overall capacity',
      editorialNote:
        'A landscaped garden atmosphere suited for intimate and mid-sized gatherings as well as evening occasions.',
      action: 'Arrange a Visit',
    },
    gallerySection: {
      heading: 'Photo Gallery',
      subtitle:
        'Curated angles of the ballroom, table arrangements, floral decor, and garden pavilion.',
      filterAriaLabel: 'Filter gallery',
      filters: {
        all: 'All',
        ballroom: 'Ballroom',
        stage: 'Stage & dance floor',
        tables: 'Table arrangements',
        decorations: 'Decorations',
        pavilions: 'Pavilions',
      },
      viewAllAction: 'View all photographs',
      showLessAction: 'Show fewer photographs',
      photoCountLabel: (shown, total) => `${shown} / ${total}`,
    },
    mobileBar: {
      ariaLabel: 'Quick actions',
      call: 'Call',
      tour3d: '3D view',
      arrangeVisit: 'Arrange a visit',
    },
    lightbox: {
      openPhotoHint: 'Open full screen',
      closeLabel: 'Close viewer',
      previousLabel: 'Previous photograph',
      nextLabel: 'Next photograph',
      dialogLabel: 'Photograph viewer',
    },
    model3d: {
      heading: 'The Hall in 3D',
      subtitle:
        'Explore an illustrative spatial model of the ballroom by switching camera modes or selecting key areas.',
      canvasAriaLabel: 'Astafyan Hall interactive 3D model',
      modesGroupLabel: 'Camera modes',
      hotspotsGroupLabel: 'Ballroom highlights',
      disclaimerLine1: 'Approximate model created from photographs.',
      disclaimerLine2: 'Dimensions and table layout are indicative.',
      launchButton: 'Open 3D Model',
      launchHint:
        'The 3D viewer loads only on request to keep the initial page fast.',
      loadingLabel: 'Preparing 3D view…',
      zoomIn: 'Zoom in',
      zoomOut: 'Zoom out',
      resetCamera: 'Reset view',
      enterFullscreen: 'Full screen',
      exitFullscreen: 'Exit full screen',
      showHotspots: 'Show pins',
      hideHotspots: 'Hide pins',
      showRoof: 'Show ceiling',
      hideRoof: 'Hide ceiling',
      photoReferenceLabel: 'Actual photograph',
      closePhotoLabel: 'Close photograph',
      interactionHint: 'Drag to rotate · Scroll or pinch to zoom',
      webglFallbackNotice:
        '3D rendering is unavailable on this device. You can browse the corresponding venue photographs below.',
      cameraModes: {
        isometric: 'Isometric',
        interior: 'Interior',
        floorplan: 'Floor Plan',
      },
      lightingModesGroupLabel: 'Lighting modes',
      lightingModes: {
        day: 'Day',
        evening: 'Evening',
      },
      lightingSimulationNote:
        'Lighting modes are illustrative simulations only.',
      hotspots: {
        stage: {
          label: 'Stage',
          description:
            'Raised stage framed by dark pleated curtains, central LED screen, and lattice side panels.',
        },
        dancefloor: {
          label: 'Dance Floor',
          description:
            'Central dark veined marble dance floor with subtle lighting reflections and open circulation.',
        },
        chandeliers: {
          label: 'Chandeliers',
          description:
            'Dark circular ceiling dome, grand amber crystal chandelier, flanking chandeliers, and lighting truss.',
        },
        tables: {
          label: 'Tables',
          description:
            'Round banquet tables dressed in cream linens with gold-framed chairs and formal place settings.',
        },
        florals: {
          label: 'Floral Decor',
          description:
            'Ceremonial white pleated medallions framed by sculpted arches and layered white florals.',
        },
      },
    },
    inquiry: {
      heading: 'Let us arrange your visit',
      subtitle:
        'Share a few details to prepare a ready-to-send message before opening WhatsApp.',
      disclaimer:
        'Submitting an inquiry does not confirm a reservation. Visit times and date availability are confirmed directly with our team.',
      fields: {
        eventType: 'Event type',
        eventTypePlaceholder: 'Select event type',
        date: 'Preferred date',
        dateFlexible: 'My preferred date is flexible',
        dateFlexibleHint: 'You may leave the date blank or enter an approximate date',
        requestAvailability: 'Request date availability',
        requestAvailabilityHint: 'An inquiry does not hold or confirm any date',
        guests: 'Estimated number of guests',
        guestsPlaceholder: 'For example, 180',
        space: 'Hall or pavilion',
        message: 'Optional message',
        messagePlaceholder: 'Add any questions or preferences…',
      },
      eventTypes: [
        { id: 'wedding', label: 'Wedding' },
        { id: 'engagement', label: 'Engagement' },
        { id: 'baptism', label: 'Baptism' },
        { id: 'birthday', label: 'Birthday Celebration' },
        { id: 'corporate', label: 'Corporate Event' },
        { id: 'other', label: 'Other Occasion' },
      ],
      spaceOptions: [
        {
          id: 'hall',
          label: 'Event Hall',
          hint: '50–600 guests',
          min: 50,
          max: 600,
        },
        {
          id: 'pavilion',
          label: 'Outdoor / Indoor Pavilion',
          hint: '6–80 guests',
          min: 6,
          max: 80,
        },
        {
          id: 'undecided',
          label: 'Not sure yet',
          hint: '6–600 guests',
          min: 6,
          max: 600,
        },
      ],
      actions: {
        prepareMessage: 'Prepare message',
        openWhatsApp: 'Open in WhatsApp',
        copyMessage: 'Copy text',
        copiedMessage: 'Copied',
        regenerate: 'Reset message text',
        directions: 'Get directions',
        callNow: 'Call',
      },
      preview: {
        heading: 'Message preview',
        hint: 'You may review and edit the message before opening WhatsApp. Messages are never sent automatically.',
        editedBadge: 'Edited manually',
        confirmExternalLabel:
          'I understand this opens WhatsApp externally and does not confirm a reservation.',
        confirmExternalError:
          'Please confirm before opening WhatsApp.',
      },
      location: {
        eyebrow: 'Location & Contact',
      },
      validation: {
        eventTypeRequired: 'Please select an event type.',
        dateRequired: 'Please choose a preferred date or mark it as flexible.',
        datePast: 'The preferred date cannot be in the past.',
        guestsRequired: 'Please enter an estimated number of guests.',
        guestsRange: (min, max) =>
          `For the selected option, guest count must be between ${min} and ${max}.`,
        spaceRequired: 'Please select a preferred space.',
        messageEmpty: 'The message text cannot be empty.',
        messageTooLong: 'Optional note must not exceed 600 characters.',
      },
      messageTemplate: {
        greeting:
          'Hello, I would like to arrange a visit to Astafyan Hall & Tavern.',
        greetingAvailability:
          'Hello, I would like to request date availability and arrange a visit to Astafyan Hall & Tavern.',
        eventType: 'Event type:',
        date: 'Preferred date:',
        dateFlexibleOnly: 'Flexible (open to available dates)',
        dateFlexibleSuffix: '(flexible)',
        guests: 'Estimated guests:',
        space: 'Preferred space:',
        availabilityLine: 'Availability request: Please share availability around this date.',
        note: 'Additional note:',
        closing:
          'Please contact me to confirm a visit time and date availability.',
      },
    },
    contact: {
      phoneLabel: 'Telephone',
      socialLabel: 'Social channels',
    },
    media: {
      hall: {
        alt: 'Overall view of the Astafyan Hall ballroom with crystal chandelier, arched windows, marble flooring, and white floral decor.',
        caption: 'Overall view of the hall',
        roleLabel: 'Overall view of the hall',
      },
      emblem: {
        alt: 'Official Astafyan Hall & Tavern emblem featuring a gold crown and two heraldic lions on a dark espresso ground.',
        caption: 'Official emblem',
        roleLabel: 'Official brand emblem',
      },
      florals: {
        alt: 'View of Astafyan Hall framed through white floral arches on sculpted golden spiral stands overlooking the dance floor.',
        caption: 'View through floral arches',
        roleLabel: 'View through floral arches',
      },
      tables: {
        alt: 'Banquet table arrangements inside Astafyan Hall with white and gold chairs, elevated white florals, and crystal chandeliers.',
        caption: 'Table arrangements',
        roleLabel: 'Table arrangements',
      },
      stage: {
        alt: 'Stage and ballroom view in Astafyan Hall with screen, draped curtains, circular ceiling lighting, and polished marble floor.',
        caption: 'Stage and ballroom',
        roleLabel: 'Stage and ballroom',
      },
      arches: {
        alt: 'Architectural details of Astafyan Hall featuring classical arched windows, fluted pilasters, crystal chandeliers, and dance floor lighting.',
        caption: 'Architectural details',
        roleLabel: 'Architectural details',
      },
      backdrop: {
        alt: 'White pleated circular ceremonial backdrop with layered white floral arrangements, golden stands, and candle pillars.',
        caption: 'Floral decoration',
        roleLabel: 'Floral decoration',
      },
      terrace: {
        alt: 'Garden pavilion setting under willow trees beside a terraced stone wall, with a table laid for dining and wine.',
        caption: 'Garden setting',
        roleLabel: 'Garden setting',
      },
      exterior: {
        alt: 'Illuminated exterior facade of Astafyan Hall at night beneath a deep blue sky and moon.',
        caption: 'Exterior at night',
        roleLabel: 'Exterior at night',
      },
    },
    setupDrawer: {
      heading: 'Local image importer',
      closeLabel: 'Close setup',
      description: (count) =>
        `All ${count} original venue photographs are already bundled in this project. If needed, you can override them locally with exact-filename files (IndexedDB).`,
      statusLocal: 'Local',
      statusBundled: 'Bundled',
      dropHint: 'Drag JPG / WebP files here or select from your device',
      chooseFiles: 'Choose files',
      resetOriginals: 'Restore originals',
      close: 'Close',
      feedbackUnmatched: (names) =>
        `Unmatched files: ${names}. Use the exact JPG/WebP filenames listed in the manifest.`,
      feedbackPartial: (imported, skipped) =>
        `Saved ${imported} file(s). Skipped: ${skipped}.`,
      feedbackSaved: (count) => `Saved ${count} local image(s).`,
      feedbackReset: 'Restored the bundled original venue photographs.',
    },
  },

  ru: {
    meta: {
      title: 'Astafyan Hall & Tavern — Банкетные залы и павильоны, Джрвеж',
      description:
        'Astafyan Hall & Tavern — банкетные залы, а также открытые и закрытые павильоны в Джрвеже, Армения.',
    },
    address: 'Джрвеж, 2-й квартал, 6/10',
    demoLabel: 'Неофициальная демонстрационная концепция',
    navigation: {
      ariaLabel: 'Основная навигация',
      mobileDrawerLabel: 'Мобильная навигация',
      mobileLinksLabel: 'Мобильные ссылки',
      languageSwitcherLabel: 'Выбрать язык',
      halls: 'Залы',
      tour3d: '3D-тур',
      pavilions: 'Павильоны',
      gallery: 'Галерея',
      contact: 'Контакты',
      planVisit: 'Запланировать визит',
      openMenu: 'Открыть меню',
      closeMenu: 'Закрыть меню',
    },
    hero: {
      subtitle: 'Для самых важных событий вашей жизни',
      description: 'Банкетные залы и павильоны в Джрвеже.',
      primaryAction: 'Исследовать зал в 3D',
      secondaryAction: 'Договориться о визите',
      previousSlide: 'Предыдущее фото',
      nextSlide: 'Следующее фото',
      controlsLabel: 'Управление фотографиями',
    },
    infoStrip: {
      ariaLabel: 'Основная информация',
      hallsLabel: 'Банкетные залы',
      hallsValue: '50–600 гостей',
      pavilionsLabel: 'Павильоны',
      pavilionsValue: '6–80 гостей',
      locationLabel: 'Расположение',
      locationValue: 'Джрвеж',
    },
    intro: {
      heading: 'Пространство, достойное вашего праздника',
      description:
        'Выберите атмосферу, созвучную вашему торжеству — просторный банкетный зал или уютные открытые и закрытые павильоны.',
      action: 'Позвонить для визита',
    },
    dialog: {
      heading: 'Позвоните, чтобы договориться о визите',
      closeLabel: 'Закрыть окно',
    },
    hallsSection: {
      heading: 'Банкетные залы',
      capacityValue: '50–600',
      capacityUnit: 'гостей',
      capacityLabel: 'Общая вместимость',
      editorialNote:
        'Хрустальные люстры, классические арочные окна, просторный танцпол, сцена и цветочная фотозона для масштабных и средних торжеств.',
      viewPhotosAction: 'Смотреть фотографии',
      inquireAction: 'Запросить информацию о зале',
    },
    pavilionsSection: {
      heading: 'Открытые и закрытые павильоны',
      capacityValue: '6–80',
      capacityUnit: 'гостей',
      capacityLabel: 'Общая вместимость',
      editorialNote:
        'Уютная садовая атмосфера для камерных и средних торжеств, а также вечерних встреч.',
      action: 'Договориться о визите',
    },
    gallerySection: {
      heading: 'Галерея',
      subtitle:
        'Избранные ракурсы банкетного зала, сервировка столов, декор и садовый павильон.',
      filterAriaLabel: 'Фильтр галереи',
      filters: {
        all: 'Все',
        ballroom: 'Банкетный зал',
        stage: 'Сцена и танцпол',
        tables: 'Сервировка столов',
        decorations: 'Декор',
        pavilions: 'Павильоны',
      },
      viewAllAction: 'Смотреть все фотографии',
      showLessAction: 'Показать меньше',
      photoCountLabel: (shown, total) => `${shown} / ${total}`,
    },
    mobileBar: {
      ariaLabel: 'Быстрые действия',
      call: 'Позвонить',
      tour3d: '3D-вид',
      arrangeVisit: 'Запись на визит',
    },
    lightbox: {
      openPhotoHint: 'Открыть на весь экран',
      closeLabel: 'Закрыть просмотр',
      previousLabel: 'Предыдущее фото',
      nextLabel: 'Следующее фото',
      dialogLabel: 'Просмотр фотографий',
    },
    model3d: {
      heading: 'Зал в 3D',
      subtitle:
        'Изучите приблизительный пространственный макет зала, переключая режимы камеры или выбирая ключевые зоны.',
      canvasAriaLabel: 'Интерактивный 3D-макет Astafyan Hall',
      modesGroupLabel: 'Режимы камеры',
      hotspotsGroupLabel: 'Ключевые зоны зала',
      disclaimerLine1: 'Приблизительный макет, созданный на основе фотографий.',
      disclaimerLine2: 'Размеры и расстановка столов являются условными.',
      launchButton: 'Открыть 3D-макет',
      launchHint:
        '3D-модель загружается только по запросу, чтобы сохранить быструю загрузку страницы.',
      loadingLabel: 'Подготовка 3D-просмотра…',
      zoomIn: 'Приблизить',
      zoomOut: 'Отдалить',
      resetCamera: 'Сбросить вид',
      enterFullscreen: 'На весь экран',
      exitFullscreen: 'Выйти из полноэкранного режима',
      showHotspots: 'Показать метки',
      hideHotspots: 'Скрыть метки',
      showRoof: 'Показать потолок',
      hideRoof: 'Скрыть потолок',
      photoReferenceLabel: 'Реальная фотография',
      closePhotoLabel: 'Закрыть фотографию',
      interactionHint: 'Перетаскивайте для вращения · Масштабируйте для деталей',
      webglFallbackNotice:
        'На этом устройстве 3D-отображение недоступно. Ниже можно просмотреть соответствующие реальные фотографии по зонам.',
      cameraModes: {
        isometric: 'Изометрия',
        interior: 'Интерьер',
        floorplan: 'План',
      },
      lightingModesGroupLabel: 'Режимы освещения',
      lightingModes: {
        day: 'День',
        evening: 'Вечер',
      },
      lightingSimulationNote:
        'Режимы освещения являются демонстрационной симуляцией.',
      hotspots: {
        stage: {
          label: 'Сцена',
          description:
            'Приподнятая сцена с тёмными портьерами, центральным LED-экраном и боковыми декоративными панелями.',
        },
        dancefloor: {
          label: 'Танцпол',
          description:
            'Центральный тёмный мраморный танцпол со световыми отражениями и свободным пространством вокруг.',
        },
        chandeliers: {
          label: 'Люстры',
          description:
            'Тёмный круглый купол потолка, большая хрустальная люстра, боковые люстры и световая ферма.',
        },
        tables: {
          label: 'Столы',
          description:
            'Круглые банкетные столы с кремовыми скатертями, золотыми стульями и классической сервировкой.',
        },
        florals: {
          label: 'Цветочный декор',
          description:
            'Торжественная фотозона с белыми плиссированными дисками, арками и белыми цветочными композициями.',
        },
      },
    },
    inquiry: {
      heading: 'Договоримся о визите',
      subtitle:
        'Укажите основные детали, чтобы подготовить текст сообщения перед открытием WhatsApp.',
      disclaimer:
        'Отправка запроса не подтверждает бронирование. Время визита и свободные даты согласовываются напрямую с нашей командой.',
      fields: {
        eventType: 'Тип мероприятия',
        eventTypePlaceholder: 'Выберите тип мероприятия',
        date: 'Предпочитаемая дата',
        dateFlexible: 'Дата является гибкой',
        dateFlexibleHint: 'Можно оставить поле пустым или указать ориентировочную дату',
        requestAvailability: 'Уточнить доступность даты',
        requestAvailabilityHint: 'Запрос не удерживает и не бронирует дату',
        guests: 'Примерное количество гостей',
        guestsPlaceholder: 'Например, 180',
        space: 'Зал или павильон',
        message: 'Дополнительное сообщение (по желанию)',
        messagePlaceholder: 'Добавьте ваши вопросы или пожелания…',
      },
      eventTypes: [
        { id: 'wedding', label: 'Свадьба' },
        { id: 'engagement', label: 'Помолвка' },
        { id: 'baptism', label: 'Крещение' },
        { id: 'birthday', label: 'День рождения' },
        { id: 'corporate', label: 'Корпоративное мероприятие' },
        { id: 'other', label: 'Другое событие' },
      ],
      spaceOptions: [
        {
          id: 'hall',
          label: 'Банкетный зал',
          hint: '50–600 гостей',
          min: 50,
          max: 600,
        },
        {
          id: 'pavilion',
          label: 'Открытый / закрытый павильон',
          hint: '6–80 гостей',
          min: 6,
          max: 80,
        },
        {
          id: 'undecided',
          label: 'Пока не определился(лась)',
          hint: '6–600 гостей',
          min: 6,
          max: 600,
        },
      ],
      actions: {
        prepareMessage: 'Подготовить сообщение',
        openWhatsApp: 'Открыть в WhatsApp',
        copyMessage: 'Копировать текст',
        copiedMessage: 'Скопировано',
        regenerate: 'Восстановить текст',
        directions: 'Проложить маршрут',
        callNow: 'Позвонить',
      },
      preview: {
        heading: 'Предпросмотр сообщения',
        hint: 'Вы можете отредактировать текст перед открытием WhatsApp. Сообщение никогда не отправляется автоматически.',
        editedBadge: 'Изменено вручную',
        confirmExternalLabel:
          'Подтверждаю, что откроется внешнее приложение WhatsApp, и этот запрос не подтверждает бронирование.',
        confirmExternalError:
          'Пожалуйста, подтвердите перед открытием WhatsApp.',
      },
      location: {
        eyebrow: 'Адрес и контакты',
      },
      validation: {
        eventTypeRequired: 'Пожалуйста, выберите тип мероприятия.',
        dateRequired: 'Пожалуйста, укажите предпочитаемую дату или отметьте «гибкая».',
        datePast: 'Дата не может быть в прошлом.',
        guestsRequired: 'Пожалуйста, укажите примерное количество гостей.',
        guestsRange: (min, max) =>
          `Для выбранного варианта число гостей должно быть в диапазоне ${min}–${max}.`,
        spaceRequired: 'Пожалуйста, выберите предпочитаемое пространство.',
        messageEmpty: 'Текст сообщения не может быть пустым.',
        messageTooLong: 'Дополнительное сообщение не должно превышать 600 символов.',
      },
      messageTemplate: {
        greeting:
          'Здравствуйте! Хотел(а) бы договориться о визите в Astafyan Hall & Tavern.',
        greetingAvailability:
          'Здравствуйте! Хотел(а) бы уточнить доступность даты и договориться о визите в Astafyan Hall & Tavern.',
        eventType: 'Тип мероприятия:',
        date: 'Предпочитаемая дата:',
        dateFlexibleOnly: 'Гибкая (открыт(а) к доступным датам)',
        dateFlexibleSuffix: '(гибкая)',
        guests: 'Примерное количество гостей:',
        space: 'Предпочитаемое пространство:',
        availabilityLine: 'Запрос доступности: пожалуйста, подскажите свободные даты рядом с указанным периодом.',
        note: 'Дополнительное примечание:',
        closing:
          'Пожалуйста, свяжитесь со мной для уточнения времени визита и свободных дат.',
      },
    },
    contact: {
      phoneLabel: 'Телефон',
      socialLabel: 'Социальные сети',
    },
    media: {
      hall: {
        alt: 'Общий вид банкетного зала Astafyan Hall с хрустальной люстрой, арочными окнами, мраморным полом и белым цветочным оформлением.',
        caption: 'Общий вид зала',
        roleLabel: 'Общий вид зала',
      },
      emblem: {
        alt: 'Официальная эмблема Astafyan Hall & Tavern с золотой короной и двумя львами на тёмно-кофейном фоне.',
        caption: 'Официальная эмблема',
        roleLabel: 'Официальная эмблема бренда',
      },
      florals: {
        alt: 'Ракурс зала Astafyan Hall сквозь белые цветочные арки на золотых спиральных стойках с видом на танцпол.',
        caption: 'Вид сквозь цветочные арки',
        roleLabel: 'Вид сквозь цветочные арки',
      },
      tables: {
        alt: 'Сервировка столов в Astafyan Hall с белыми и золотыми стульями, высокими цветочными композициями и хрустальными люстрами.',
        caption: 'Сервировка столов',
        roleLabel: 'Сервировка столов',
      },
      stage: {
        alt: 'Сцена и танцпол Astafyan Hall с экраном, драпированными шторами, круговым потолочным освещением и мраморным полом.',
        caption: 'Сцена и танцпол',
        roleLabel: 'Сцена и танцпол',
      },
      arches: {
        alt: 'Архитектурные детали Astafyan Hall: классические арочные окна, пилястры, хрустальные люстры и подсветка танцпола.',
        caption: 'Архитектурные детали',
        roleLabel: 'Архитектурные детали',
      },
      backdrop: {
        alt: 'Белая плиссированная фотозона с объёмным цветочным декором, золотыми стойками и свечами.',
        caption: 'Цветочное оформление',
        roleLabel: 'Цветочное оформление',
      },
      terrace: {
        alt: 'Садовый павильон под ветвями ивы у каменной стены со столом, сервированным для ужина с вином.',
        caption: 'Садовая обстановка',
        roleLabel: 'Садовая обстановка',
      },
      exterior: {
        alt: 'Освещённый фасад комплекса Astafyan Hall вечером под тёмно-синим небом и луной.',
        caption: 'Фасад вечером',
        roleLabel: 'Фасад вечером',
      },
    },
    setupDrawer: {
      heading: 'Локальный импорт фотографий',
      closeLabel: 'Закрыть настройки',
      description: (count) =>
        `Все ${count} оригинальных фотографий уже включены в проект. При необходимости их можно локально заменить файлами с теми же именами (IndexedDB).`,
      statusLocal: 'Локальный',
      statusBundled: 'В проекте',
      dropHint: 'Перетащите файлы JPG / WebP сюда или выберите с устройства',
      chooseFiles: 'Выбрать файлы',
      resetOriginals: 'Восстановить оригиналы',
      close: 'Закрыть',
      feedbackUnmatched: (names) =>
        `Неподходящие файлы: ${names}. Используйте точные имена JPG/WebP из manifest.`,
      feedbackPartial: (imported, skipped) =>
        `Сохранено файлов: ${imported}. Пропущено: ${skipped}.`,
      feedbackSaved: (count) => `Локальные фотографии сохранены (${count}).`,
      feedbackReset: 'Восстановлены встроенные оригинальные фотографии.',
    },
  },
};
