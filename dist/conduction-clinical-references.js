// Generated from separately reviewed approximate clinical boundaries. Individual coverage status; timings approximate.
export const conductionClinicalReferences={
 "ptb-08215": {
  "recordId": "ptb-08215",
  "kind": "patient-interpreted",
  "status": "trace-reviewed",
  "recordSha256": "58639475a1b1c36a2c5ee3cb4ce68cc872e7e85521324f9b691b7c215d4d84f4",
  "signalSha256": "9be4d7bde5d21eef390c104c11c4ccda6f383736fd0f7c502b0e1cc21b50a27c",
  "duration": 10,
  "scenario": "af",
  "ventricularMechanism": "supraventricular-interpreted",
  "atrialVisibility": [],
  "atrialActivity": {
   "kind": "fibrillation",
   "ranges": [
    [
     0,
     9.84
    ]
   ],
   "timingScope": "Schematic atrial field, not measured individual f-wave activation times"
  },
  "timingUncertaintySeconds": 0.016,
  "pDuration": 0.08,
  "atria": [],
  "ventricles": [
   {
    "start": 0.16,
    "duration": 0.072,
    "kind": "interpreted",
    "uncertaintySeconds": 0.016
   },
   {
    "start": 0.952,
    "duration": 0.076,
    "kind": "interpreted",
    "uncertaintySeconds": 0.016
   },
   {
    "start": 1.552,
    "duration": 0.078,
    "kind": "interpreted",
    "uncertaintySeconds": 0.016
   },
   {
    "start": 2.294,
    "duration": 0.09,
    "kind": "interpreted",
    "uncertaintySeconds": 0.016
   },
   {
    "start": 3.168,
    "duration": 0.086,
    "kind": "interpreted",
    "uncertaintySeconds": 0.016
   },
   {
    "start": 3.788,
    "duration": 0.08,
    "kind": "interpreted",
    "uncertaintySeconds": 0.016
   },
   {
    "start": 4.402,
    "duration": 0.078,
    "kind": "interpreted",
    "uncertaintySeconds": 0.016
   },
   {
    "start": 5.218,
    "duration": 0.084,
    "kind": "interpreted",
    "uncertaintySeconds": 0.016
   },
   {
    "start": 5.952,
    "duration": 0.084,
    "kind": "interpreted",
    "uncertaintySeconds": 0.016
   },
   {
    "start": 6.736,
    "duration": 0.09,
    "kind": "interpreted",
    "uncertaintySeconds": 0.016
   },
   {
    "start": 7.414,
    "duration": 0.084,
    "kind": "interpreted",
    "uncertaintySeconds": 0.016
   },
   {
    "start": 8.116,
    "duration": 0.08,
    "kind": "interpreted",
    "uncertaintySeconds": 0.016
   },
   {
    "start": 8.902,
    "duration": 0.082,
    "kind": "interpreted",
    "uncertaintySeconds": 0.016
   }
  ],
  "atrialAssessment": "fibrillation",
  "uncertainRanges": [
   [
    9.84,
    10
   ]
  ],
  "note": "Исходная аннотация ФП согласуется с отсутствием организованных P и нерегулярными R–R в этой записи. Предсердное мерцание показано условным полем, без выдуманной частоты отдельных f, синусового старта или интервала P–Q. После переменного АВ-проведения желудочковые пути показаны учебно в собственных приблизительно размеченных границах13 узких QRS. Время отбора импульсов АВ-узлом и внутрисердечная карта не измерены. Плоский хвост исключён из обычной схемы.",
  "remaining": [],
  "evidence": {
   "eventSource": "Visually reviewed approximate supports of the actual patient trace; no inferred P clock",
   "anatomicalTimings": "Illustrative, not invasively measured",
   "reviewMethod": "agent visual review of original synchronous all12 full10s trace,13 individual narrow QRS supports and all12 edges; source AFIB annotation and irregular ventricular response; approximate educational interpretation, not expert adjudication",
   "reviewAssets": [
    "ptb-08215-all-10s.png",
    "ptb-08215-qrs-candidates.png",
    "ptb-08215-edges-all12.png"
   ]
  }
 },
 "ptb-00023": {
  "recordId": "ptb-00023",
  "kind": "patient-interpreted",
  "status": "trace-reviewed",
  "recordSha256": "21a3ada389dfa0a439ad15cf4c8c47af17381e934cf89e12d5454130e97db171",
  "signalSha256": "2c30a2b66a8429fac5edbe936d205b2b1d5c28fef25f01a2991bd5035b5b88ba",
  "duration": 10,
  "scenario": "flutter",
  "ventricularMechanism": "supraventricular-interpreted",
  "atrialVisibility": [],
  "atrialActivity": {
   "kind": "flutter",
   "ranges": [
    [
     0.06,
     9.9
    ]
   ],
   "crests": [
    0.126,
    0.362,
    0.598,
    0.828,
    1.064,
    1.294,
    1.528,
    1.756,
    1.988,
    2.216,
    2.452,
    2.686,
    2.924,
    3.16,
    3.398,
    3.636,
    3.872,
    4.11,
    4.35,
    4.584,
    4.824,
    5.06,
    5.296,
    5.532,
    5.768,
    6.004,
    6.238,
    6.47,
    6.708,
    6.936,
    7.172,
    7.4,
    7.63,
    7.856,
    8.09,
    8.324,
    8.562,
    8.796,
    9.034,
    9.272,
    9.512,
    9.748
   ],
   "uncertaintySeconds": 0.02,
   "markerSemantics": "positive F crest in V1, not atrial onset",
   "timingScope": "Observed approximate visible F crests anchor schematic loop interpolation only; no fitted period or extrapolation outside observed crest pair"
  },
  "timingUncertaintySeconds": 0.02,
  "pDuration": 0.08,
  "atria": [],
  "ventricles": [
   {
    "start": 0.424,
    "duration": 0.072,
    "kind": "interpreted",
    "uncertaintySeconds": 0.016
   },
   {
    "start": 0.894,
    "duration": 0.07,
    "kind": "interpreted",
    "uncertaintySeconds": 0.016
   },
   {
    "start": 1.358,
    "duration": 0.07,
    "kind": "interpreted",
    "uncertaintySeconds": 0.016
   },
   {
    "start": 1.822,
    "duration": 0.068,
    "kind": "interpreted",
    "uncertaintySeconds": 0.016
   },
   {
    "start": 2.282,
    "duration": 0.068,
    "kind": "interpreted",
    "uncertaintySeconds": 0.016
   },
   {
    "start": 2.744,
    "duration": 0.074,
    "kind": "interpreted",
    "uncertaintySeconds": 0.016
   },
   {
    "start": 3.22,
    "duration": 0.074,
    "kind": "interpreted",
    "uncertaintySeconds": 0.016
   },
   {
    "start": 3.698,
    "duration": 0.07,
    "kind": "interpreted",
    "uncertaintySeconds": 0.016
   },
   {
    "start": 4.172,
    "duration": 0.074,
    "kind": "interpreted",
    "uncertaintySeconds": 0.016
   },
   {
    "start": 4.648,
    "duration": 0.07,
    "kind": "interpreted",
    "uncertaintySeconds": 0.016
   },
   {
    "start": 5.122,
    "duration": 0.07,
    "kind": "interpreted",
    "uncertaintySeconds": 0.016
   },
   {
    "start": 5.594,
    "duration": 0.074,
    "kind": "interpreted",
    "uncertaintySeconds": 0.016
   },
   {
    "start": 6.064,
    "duration": 0.072,
    "kind": "interpreted",
    "uncertaintySeconds": 0.016
   },
   {
    "start": 6.534,
    "duration": 0.07,
    "kind": "interpreted",
    "uncertaintySeconds": 0.016
   },
   {
    "start": 7,
    "duration": 0.07,
    "kind": "interpreted",
    "uncertaintySeconds": 0.016
   },
   {
    "start": 7.464,
    "duration": 0.068,
    "kind": "interpreted",
    "uncertaintySeconds": 0.016
   },
   {
    "start": 7.924,
    "duration": 0.068,
    "kind": "interpreted",
    "uncertaintySeconds": 0.016
   },
   {
    "start": 8.378,
    "duration": 0.076,
    "kind": "interpreted",
    "uncertaintySeconds": 0.016
   },
   {
    "start": 8.858,
    "duration": 0.072,
    "kind": "interpreted",
    "uncertaintySeconds": 0.016
   },
   {
    "start": 9.334,
    "duration": 0.072,
    "kind": "interpreted",
    "uncertaintySeconds": 0.016
   },
   {
    "start": 9.81,
    "duration": 0.074,
    "kind": "interpreted",
    "uncertaintySeconds": 0.016
   }
  ],
  "atrialAssessment": "flutter",
  "uncertainRanges": [
   [
    0,
    0.06
   ],
   [
    9.9,
    10
   ]
  ],
  "note": "Вместо отдельных P в исходной записи видны организованные волны F. Схема использует42 приблизительных пика F в V1 и21 собственный QRS; исходное заключение указывает проведение2:1. Пики F не названы началами предсердного возбуждения и не назначены точными причинами соседнего QRS. Между соседними пиками движется условный круг; перед первым и после последнего пика его фаза не достраивается. Точный контур трепетания, задержка АВ-узла и анатомические промежуточные времена не измерены. Желудочковые пути показаны учебно внутри размеченных QRS; синусового старта нет.",
  "remaining": [],
  "evidence": {
   "eventSource": "Visually reviewed approximate supports of the actual patient trace; no inferred P clock",
   "anatomicalTimings": "Illustrative, not invasively measured",
   "reviewMethod": "agent visual review of original synchronous all12 full10s trace,21 QRS supports,42 visible positive F crests in raw V1 strips and all12 edges; approximate educational interpretation, not expert adjudication",
   "reviewAssets": [
    "ptb-00023-all-10s.png",
    "ptb-00023-qrs-candidates.png",
    "ptb-00023-edges-all12.png",
    "ptb-00023-f-crest-review.png"
   ]
  }
 },
 "ptb-07889": {
  "recordId": "ptb-07889",
  "kind": "patient-interpreted",
  "status": "trace-reviewed",
  "recordSha256": "e35e0008c68d56b14d0154ad548db53c1399d45738eb5556edd0fd29fb1b01e6",
  "signalSha256": "790d3b7382bfc2b64288c2d8895082a451b37f37df0e8e93c33c619bdb88dbe8",
  "duration": 10,
  "scenario": "svt",
  "ventricularMechanism": "supraventricular-interpreted",
  "atrialVisibility": [],
  "timingUncertaintySeconds": 0.016,
  "pDuration": 0.08,
  "atria": [],
  "ventricles": [
   {
    "start": 0.046,
    "duration": 0.08,
    "kind": "interpreted",
    "uncertaintySeconds": 0.016
   },
   {
    "start": 0.432,
    "duration": 0.072,
    "kind": "interpreted",
    "uncertaintySeconds": 0.016
   },
   {
    "start": 0.802,
    "duration": 0.072,
    "kind": "interpreted",
    "uncertaintySeconds": 0.016
   },
   {
    "start": 1.196,
    "duration": 0.068,
    "kind": "interpreted",
    "uncertaintySeconds": 0.016
   },
   {
    "start": 1.558,
    "duration": 0.072,
    "kind": "interpreted",
    "uncertaintySeconds": 0.016
   },
   {
    "start": 1.928,
    "duration": 0.074,
    "kind": "interpreted",
    "uncertaintySeconds": 0.016
   },
   {
    "start": 2.306,
    "duration": 0.072,
    "kind": "interpreted",
    "uncertaintySeconds": 0.016
   },
   {
    "start": 2.678,
    "duration": 0.072,
    "kind": "interpreted",
    "uncertaintySeconds": 0.016
   },
   {
    "start": 3.056,
    "duration": 0.072,
    "kind": "interpreted",
    "uncertaintySeconds": 0.016
   },
   {
    "start": 3.434,
    "duration": 0.07,
    "kind": "interpreted",
    "uncertaintySeconds": 0.016
   },
   {
    "start": 3.808,
    "duration": 0.07,
    "kind": "interpreted",
    "uncertaintySeconds": 0.016
   },
   {
    "start": 4.182,
    "duration": 0.07,
    "kind": "interpreted",
    "uncertaintySeconds": 0.016
   },
   {
    "start": 4.562,
    "duration": 0.072,
    "kind": "interpreted",
    "uncertaintySeconds": 0.016
   },
   {
    "start": 4.934,
    "duration": 0.07,
    "kind": "interpreted",
    "uncertaintySeconds": 0.016
   },
   {
    "start": 5.31,
    "duration": 0.072,
    "kind": "interpreted",
    "uncertaintySeconds": 0.016
   },
   {
    "start": 5.708,
    "duration": 0.07,
    "kind": "interpreted",
    "uncertaintySeconds": 0.016
   },
   {
    "start": 6.06,
    "duration": 0.072,
    "kind": "interpreted",
    "uncertaintySeconds": 0.016
   },
   {
    "start": 6.44,
    "duration": 0.072,
    "kind": "interpreted",
    "uncertaintySeconds": 0.016
   },
   {
    "start": 6.814,
    "duration": 0.07,
    "kind": "interpreted",
    "uncertaintySeconds": 0.016
   },
   {
    "start": 7.192,
    "duration": 0.07,
    "kind": "interpreted",
    "uncertaintySeconds": 0.016
   },
   {
    "start": 7.566,
    "duration": 0.072,
    "kind": "interpreted",
    "uncertaintySeconds": 0.016
   },
   {
    "start": 7.94,
    "duration": 0.072,
    "kind": "interpreted",
    "uncertaintySeconds": 0.016
   },
   {
    "start": 8.322,
    "duration": 0.07,
    "kind": "interpreted",
    "uncertaintySeconds": 0.016
   },
   {
    "start": 8.68,
    "duration": 0.074,
    "kind": "interpreted",
    "uncertaintySeconds": 0.016
   },
   {
    "start": 9.06,
    "duration": 0.07,
    "kind": "interpreted",
    "uncertaintySeconds": 0.016
   },
   {
    "start": 9.432,
    "duration": 0.072,
    "kind": "interpreted",
    "uncertaintySeconds": 0.016
   },
   {
    "start": 9.808,
    "duration": 0.07,
    "kind": "interpreted",
    "uncertaintySeconds": 0.016
   }
  ],
  "atrialAssessment": "unresolved",
  "uncertainRanges": [
   [
    9.9,
    10
   ]
  ],
  "note": "Исходное заключение указывает наджелудочковую тахикардию, но P нельзя уверенно отделить от QRS–T. Поэтому синусовый старт, ретроградные P и конкретный контур АВ-узловой либо реципрокной тахикардии не придуманы. Непоказанные предсердные события не считаются отсутствующими. Учебные желудочковые пути привязаны к27 собственным узким QRS; первый комплекс около0,046–0,126 с сохранён. Точные внутрисердечные времена, источник и АВ-задержка не измерены; край после9,9 с исключён.",
  "remaining": [],
  "evidence": {
   "eventSource": "Visually reviewed approximate supports of the actual patient trace; no inferred P clock",
   "anatomicalTimings": "Illustrative, not invasively measured",
   "reviewMethod": "agent visual review of original synchronous all12 full10s trace,27 narrow QRS including independently added initial complex and all12 recording edges; source PSVT annotation without inferred atrial mechanism; approximate educational interpretation, not expert adjudication",
   "reviewAssets": [
    "ptb-07889-all-10s.png",
    "ptb-07889-qrs-candidates.png",
    "ptb-07889-edges-all12.png"
   ]
  }
 },
 "ptb-00003": {
  "recordId": "ptb-00003",
  "kind": "patient-interpreted",
  "status": "trace-reviewed",
  "recordSha256": "60b689479b76af5b84ba2b9ecdc120f51919d7725d27f5f4604ee6413cfb1c31",
  "signalSha256": "362a934f7caadbfa6701a48d59ca0a11210e9ddfc4a9dd7a3b6126625ea0177d",
  "duration": 10,
  "scenario": "normal",
  "ventricularMechanism": null,
  "atrialVisibility": [],
  "timingUncertaintySeconds": 0.02,
  "pDuration": 0.08,
  "atria": [
   {
    "start": 0.876,
    "duration": 0.078,
    "kind": "sinus",
    "qrs": 1.014,
    "relation": "conducted",
    "uncertaintySeconds": 0.02
   },
   {
    "start": 1.84,
    "duration": 0.09,
    "kind": "sinus",
    "qrs": 1.988,
    "relation": "conducted",
    "uncertaintySeconds": 0.02
   },
   {
    "start": 2.82,
    "duration": 0.066,
    "kind": "sinus",
    "qrs": 2.95,
    "relation": "conducted",
    "uncertaintySeconds": 0.02
   },
   {
    "start": 3.78,
    "duration": 0.068,
    "kind": "sinus",
    "qrs": 3.908,
    "relation": "conducted",
    "uncertaintySeconds": 0.02
   },
   {
    "start": 4.676,
    "duration": 0.09,
    "kind": "sinus",
    "qrs": 4.822,
    "relation": "conducted",
    "uncertaintySeconds": 0.02
   },
   {
    "start": 5.598,
    "duration": 0.09,
    "kind": "sinus",
    "qrs": 5.744,
    "relation": "conducted",
    "uncertaintySeconds": 0.02
   },
   {
    "start": 6.54,
    "duration": 0.072,
    "kind": "sinus",
    "qrs": 6.674,
    "relation": "conducted",
    "uncertaintySeconds": 0.02
   },
   {
    "start": 7.462,
    "duration": 0.078,
    "kind": "sinus",
    "qrs": 7.608,
    "relation": "conducted",
    "uncertaintySeconds": 0.02
   },
   {
    "start": 8.384,
    "duration": 0.1,
    "kind": "sinus",
    "qrs": 8.542,
    "relation": "conducted",
    "uncertaintySeconds": 0.02
   },
   {
    "start": 9.35,
    "duration": 0.072,
    "kind": "sinus",
    "qrs": 9.478,
    "relation": "conducted",
    "uncertaintySeconds": 0.02
   }
  ],
  "ventricles": [
   {
    "start": 0.042,
    "duration": 0.066,
    "kind": "interpreted",
    "uncertaintySeconds": 0.02
   },
   {
    "start": 1.014,
    "duration": 0.066,
    "kind": "interpreted",
    "uncertaintySeconds": 0.02
   },
   {
    "start": 1.988,
    "duration": 0.066,
    "kind": "interpreted",
    "uncertaintySeconds": 0.02
   },
   {
    "start": 2.95,
    "duration": 0.066,
    "kind": "interpreted",
    "uncertaintySeconds": 0.02
   },
   {
    "start": 3.908,
    "duration": 0.064,
    "kind": "interpreted",
    "uncertaintySeconds": 0.02
   },
   {
    "start": 4.822,
    "duration": 0.068,
    "kind": "interpreted",
    "uncertaintySeconds": 0.02
   },
   {
    "start": 5.744,
    "duration": 0.064,
    "kind": "interpreted",
    "uncertaintySeconds": 0.02
   },
   {
    "start": 6.674,
    "duration": 0.064,
    "kind": "interpreted",
    "uncertaintySeconds": 0.02
   },
   {
    "start": 7.608,
    "duration": 0.064,
    "kind": "interpreted",
    "uncertaintySeconds": 0.02
   },
   {
    "start": 8.542,
    "duration": 0.062,
    "kind": "interpreted",
    "uncertaintySeconds": 0.02
   },
   {
    "start": 9.478,
    "duration": 0.066,
    "kind": "interpreted",
    "uncertaintySeconds": 0.02
   }
  ],
  "atrialAssessment": "sinus-interpreted",
  "uncertainRanges": [
   [
    9.9,
    10
   ]
  ],
  "note": "По повторяющимся P и их связи с QRS показана учебная схема синусового проведения. Первый QRS начинается примерно в 0,042 с; предшествующий ему P находится вне доступной записи и не дорисован.",
  "remaining": [],
  "evidence": {
   "eventSource": "Visually reviewed approximate supports of the actual patient trace; no inferred P clock",
   "anatomicalTimings": "Illustrative, not invasively measured",
   "reviewMethod": "agent visual review of every P/QRS tile, median context and all12 lead edges; approximate educational supports, not expert adjudication",
   "reviewAssets": [
    "ptb-00003-qrs-candidates.png",
    "ptb-00003-p-candidates.png",
    "ptb-00003-edges-all12.png"
   ]
  }
 },
 "ptb-00903": {
  "recordId": "ptb-00903",
  "kind": "patient-interpreted",
  "status": "trace-reviewed",
  "recordSha256": "85e342aeeddf553a2b73e7a7ce71c6adb70726c666f5476058be0ca5af2bb4fd",
  "signalSha256": "7124dde76711e045a164602e79f049df08ddc3b93bcf3aca9d63847c50f3ce29",
  "duration": 10,
  "scenario": "rbbb",
  "ventricularMechanism": null,
  "atrialVisibility": [],
  "timingUncertaintySeconds": 0.02,
  "pDuration": 0.08,
  "atria": [
   {
    "start": 0.498,
    "duration": 0.078,
    "kind": "sinus",
    "qrs": 0.648,
    "relation": "conducted",
    "uncertaintySeconds": 0.02
   },
   {
    "start": 1.222,
    "duration": 0.08,
    "kind": "sinus",
    "qrs": 1.374,
    "relation": "conducted",
    "uncertaintySeconds": 0.02
   },
   {
    "start": 1.934,
    "duration": 0.086,
    "kind": "sinus",
    "qrs": 2.096,
    "relation": "conducted",
    "uncertaintySeconds": 0.02
   },
   {
    "start": 2.658,
    "duration": 0.09,
    "kind": "sinus",
    "qrs": 2.816,
    "relation": "conducted",
    "uncertaintySeconds": 0.02
   },
   {
    "start": 3.38,
    "duration": 0.08,
    "kind": "sinus",
    "qrs": 3.536,
    "relation": "conducted",
    "uncertaintySeconds": 0.02
   },
   {
    "start": 4.104,
    "duration": 0.08,
    "kind": "sinus",
    "qrs": 4.256,
    "relation": "conducted",
    "uncertaintySeconds": 0.02
   },
   {
    "start": 4.81,
    "duration": 0.09,
    "kind": "sinus",
    "qrs": 4.972,
    "relation": "conducted",
    "uncertaintySeconds": 0.02
   },
   {
    "start": 5.516,
    "duration": 0.082,
    "kind": "sinus",
    "qrs": 5.674,
    "relation": "conducted",
    "uncertaintySeconds": 0.02
   },
   {
    "start": 6.214,
    "duration": 0.088,
    "kind": "sinus",
    "qrs": 6.376,
    "relation": "conducted",
    "uncertaintySeconds": 0.02
   },
   {
    "start": 6.926,
    "duration": 0.088,
    "kind": "sinus",
    "qrs": 7.082,
    "relation": "conducted",
    "uncertaintySeconds": 0.02
   },
   {
    "start": 7.63,
    "duration": 0.084,
    "kind": "sinus",
    "qrs": 7.782,
    "relation": "conducted",
    "uncertaintySeconds": 0.02
   },
   {
    "start": 8.314,
    "duration": 0.096,
    "kind": "sinus",
    "qrs": 8.476,
    "relation": "conducted",
    "uncertaintySeconds": 0.02
   },
   {
    "start": 9.016,
    "duration": 0.082,
    "kind": "sinus",
    "qrs": 9.17,
    "relation": "conducted",
    "uncertaintySeconds": 0.02
   },
   {
    "start": 9.71,
    "duration": 0.084,
    "kind": "sinus",
    "qrs": null,
    "relation": "unresolved",
    "uncertaintySeconds": 0.02
   }
  ],
  "ventricles": [
   {
    "start": 0.648,
    "duration": 0.13,
    "kind": "interpreted",
    "uncertaintySeconds": 0.02
   },
   {
    "start": 1.374,
    "duration": 0.128,
    "kind": "interpreted",
    "uncertaintySeconds": 0.02
   },
   {
    "start": 2.096,
    "duration": 0.134,
    "kind": "interpreted",
    "uncertaintySeconds": 0.02
   },
   {
    "start": 2.816,
    "duration": 0.13,
    "kind": "interpreted",
    "uncertaintySeconds": 0.02
   },
   {
    "start": 3.536,
    "duration": 0.13,
    "kind": "interpreted",
    "uncertaintySeconds": 0.02
   },
   {
    "start": 4.256,
    "duration": 0.13,
    "kind": "interpreted",
    "uncertaintySeconds": 0.02
   },
   {
    "start": 4.972,
    "duration": 0.132,
    "kind": "interpreted",
    "uncertaintySeconds": 0.02
   },
   {
    "start": 5.674,
    "duration": 0.13,
    "kind": "interpreted",
    "uncertaintySeconds": 0.02
   },
   {
    "start": 6.376,
    "duration": 0.128,
    "kind": "interpreted",
    "uncertaintySeconds": 0.02
   },
   {
    "start": 7.082,
    "duration": 0.128,
    "kind": "interpreted",
    "uncertaintySeconds": 0.02
   },
   {
    "start": 7.782,
    "duration": 0.13,
    "kind": "interpreted",
    "uncertaintySeconds": 0.02
   },
   {
    "start": 8.476,
    "duration": 0.13,
    "kind": "interpreted",
    "uncertaintySeconds": 0.02
   },
   {
    "start": 9.17,
    "duration": 0.13,
    "kind": "interpreted",
    "uncertaintySeconds": 0.02
   }
  ],
  "atrialAssessment": "sinus-interpreted",
  "uncertainRanges": [
   [
    0,
    0.1
   ],
   [
    9.84,
    10
   ]
  ],
  "note": "P предшествуют размеченным QRS; поздняя правая желудочковая активация показана как учебная схема блокады правой ножки. У двух QRS вручную восстановлен поздний компонент, который обрывал поиск границ. Неполные края отмечены отдельно; последний P не превращён в доказанную АВ-блокаду.",
  "remaining": [],
  "evidence": {
   "eventSource": "Visually reviewed approximate supports of the actual patient trace; no inferred P clock",
   "anatomicalTimings": "Illustrative, not invasively measured",
   "reviewMethod": "agent visual review of every P/QRS tile, median context and all12 lead edges; approximate educational supports, not expert adjudication",
   "reviewAssets": [
    "ptb-00903-qrs-candidates.png",
    "ptb-00903-p-candidates.png",
    "ptb-00903-edges-all12.png"
   ]
  }
 },
 "ptb-00102": {
  "recordId": "ptb-00102",
  "kind": "patient-interpreted",
  "status": "trace-reviewed",
  "recordSha256": "f6cd7c9132415846af8e17c8b9691c45401bc1485c7ee956c1a9cfc229c13cb8",
  "signalSha256": "e452da6073a129c0fafa671798ed709c48eba05cccbbb5aed367bb38714ebfdb",
  "duration": 10,
  "scenario": "av1",
  "ventricularMechanism": null,
  "atrialVisibility": [],
  "timingUncertaintySeconds": 0.02,
  "pDuration": 0.08,
  "atria": [
   {
    "start": 0.442,
    "duration": 0.112,
    "kind": "sinus",
    "qrs": 0.686,
    "relation": "conducted",
    "uncertaintySeconds": 0.02
   },
   {
    "start": 1.17,
    "duration": 0.112,
    "kind": "sinus",
    "qrs": 1.416,
    "relation": "conducted",
    "uncertaintySeconds": 0.02
   },
   {
    "start": 1.906,
    "duration": 0.102,
    "kind": "sinus",
    "qrs": 2.142,
    "relation": "conducted",
    "uncertaintySeconds": 0.02
   },
   {
    "start": 2.622,
    "duration": 0.112,
    "kind": "sinus",
    "qrs": 2.866,
    "relation": "conducted",
    "uncertaintySeconds": 0.02
   },
   {
    "start": 3.34,
    "duration": 0.122,
    "kind": "sinus",
    "qrs": 3.59,
    "relation": "conducted",
    "uncertaintySeconds": 0.02
   },
   {
    "start": 4.074,
    "duration": 0.116,
    "kind": "sinus",
    "qrs": 4.316,
    "relation": "conducted",
    "uncertaintySeconds": 0.02
   },
   {
    "start": 4.792,
    "duration": 0.122,
    "kind": "sinus",
    "qrs": 5.038,
    "relation": "conducted",
    "uncertaintySeconds": 0.02
   },
   {
    "start": 5.512,
    "duration": 0.104,
    "kind": "sinus",
    "qrs": 5.756,
    "relation": "conducted",
    "uncertaintySeconds": 0.02
   },
   {
    "start": 6.234,
    "duration": 0.102,
    "kind": "sinus",
    "qrs": 6.478,
    "relation": "conducted",
    "uncertaintySeconds": 0.02
   },
   {
    "start": 6.964,
    "duration": 0.114,
    "kind": "sinus",
    "qrs": 7.206,
    "relation": "conducted",
    "uncertaintySeconds": 0.02
   },
   {
    "start": 7.678,
    "duration": 0.124,
    "kind": "sinus",
    "qrs": 7.928,
    "relation": "conducted",
    "uncertaintySeconds": 0.02
   },
   {
    "start": 8.4,
    "duration": 0.116,
    "kind": "sinus",
    "qrs": 8.646,
    "relation": "conducted",
    "uncertaintySeconds": 0.02
   },
   {
    "start": 9.128,
    "duration": 0.108,
    "kind": "sinus",
    "qrs": 9.366,
    "relation": "conducted",
    "uncertaintySeconds": 0.02
   }
  ],
  "ventricles": [
   {
    "start": 0.686,
    "duration": 0.076,
    "kind": "interpreted",
    "uncertaintySeconds": 0.02
   },
   {
    "start": 1.416,
    "duration": 0.078,
    "kind": "interpreted",
    "uncertaintySeconds": 0.02
   },
   {
    "start": 2.142,
    "duration": 0.08,
    "kind": "interpreted",
    "uncertaintySeconds": 0.02
   },
   {
    "start": 2.866,
    "duration": 0.078,
    "kind": "interpreted",
    "uncertaintySeconds": 0.02
   },
   {
    "start": 3.59,
    "duration": 0.078,
    "kind": "interpreted",
    "uncertaintySeconds": 0.02
   },
   {
    "start": 4.316,
    "duration": 0.078,
    "kind": "interpreted",
    "uncertaintySeconds": 0.02
   },
   {
    "start": 5.038,
    "duration": 0.078,
    "kind": "interpreted",
    "uncertaintySeconds": 0.02
   },
   {
    "start": 5.756,
    "duration": 0.078,
    "kind": "interpreted",
    "uncertaintySeconds": 0.02
   },
   {
    "start": 6.478,
    "duration": 0.08,
    "kind": "interpreted",
    "uncertaintySeconds": 0.02
   },
   {
    "start": 7.206,
    "duration": 0.078,
    "kind": "interpreted",
    "uncertaintySeconds": 0.02
   },
   {
    "start": 7.928,
    "duration": 0.08,
    "kind": "interpreted",
    "uncertaintySeconds": 0.02
   },
   {
    "start": 8.646,
    "duration": 0.08,
    "kind": "interpreted",
    "uncertaintySeconds": 0.02
   },
   {
    "start": 9.366,
    "duration": 0.08,
    "kind": "interpreted",
    "uncertaintySeconds": 0.02
   }
  ],
  "atrialAssessment": "sinus-interpreted",
  "uncertainRanges": [
   [
    0,
    0.08
   ],
   [
    9.9,
    10
   ]
  ],
  "note": "Сохранена повторяющаяся связь P с узкими QRS и удлинённый интервал между их началами. Показана учебная схема АВ-задержки; измерение PR не равно времени прохождения только АВ-узла.",
  "remaining": [],
  "evidence": {
   "eventSource": "Visually reviewed approximate supports of the actual patient trace; no inferred P clock",
   "anatomicalTimings": "Illustrative, not invasively measured",
   "reviewMethod": "agent visual review of every P/QRS tile, median context and all12 lead edges; approximate educational supports, not expert adjudication",
   "reviewAssets": [
    "ptb-00102-qrs-candidates.png",
    "ptb-00102-p-candidates.png",
    "ptb-00102-edges-all12.png"
   ]
  }
 },
 "ptb-00698": {
  "recordId": "ptb-00698",
  "kind": "patient-interpreted",
  "status": "trace-reviewed",
  "recordSha256": "fb1ac12faa9fc2dc848eb12007087cf30d849cd16c4a8acedf3c1a6123fd39fd",
  "signalSha256": "82ca5040dfa2052c498b56d622be41f743336ab8abe7a661641e56eb1bd2b3dc",
  "duration": 10,
  "scenario": "normal",
  "ventricularMechanism": null,
  "atrialVisibility": [],
  "timingUncertaintySeconds": 0.02,
  "pDuration": 0.08,
  "atria": [
   {
    "start": 0.508,
    "duration": 0.066,
    "kind": "sinus",
    "qrs": 0.616,
    "relation": "conducted",
    "uncertaintySeconds": 0.02
   },
   {
    "start": 1.014,
    "duration": 0.078,
    "kind": "sinus",
    "qrs": 1.128,
    "relation": "conducted",
    "uncertaintySeconds": 0.02
   },
   {
    "start": 1.556,
    "duration": 0.068,
    "kind": "sinus",
    "qrs": 1.668,
    "relation": "conducted",
    "uncertaintySeconds": 0.02
   },
   {
    "start": 2.086,
    "duration": 0.064,
    "kind": "sinus",
    "qrs": 2.2,
    "relation": "conducted",
    "uncertaintySeconds": 0.02
   },
   {
    "start": 2.59,
    "duration": 0.076,
    "kind": "sinus",
    "qrs": 2.702,
    "relation": "conducted",
    "uncertaintySeconds": 0.02
   },
   {
    "start": 3.142,
    "duration": 0.072,
    "kind": "sinus",
    "qrs": 3.25,
    "relation": "conducted",
    "uncertaintySeconds": 0.02
   },
   {
    "start": 3.664,
    "duration": 0.08,
    "kind": "sinus",
    "qrs": 3.78,
    "relation": "conducted",
    "uncertaintySeconds": 0.02
   },
   {
    "start": 4.194,
    "duration": 0.064,
    "kind": "sinus",
    "qrs": 4.306,
    "relation": "conducted",
    "uncertaintySeconds": 0.02
   },
   {
    "start": 4.722,
    "duration": 0.064,
    "kind": "sinus",
    "qrs": 4.838,
    "relation": "conducted",
    "uncertaintySeconds": 0.02
   },
   {
    "start": 5.242,
    "duration": 0.068,
    "kind": "sinus",
    "qrs": 5.348,
    "relation": "conducted",
    "uncertaintySeconds": 0.02
   },
   {
    "start": 5.788,
    "duration": 0.06,
    "kind": "sinus",
    "qrs": 5.894,
    "relation": "conducted",
    "uncertaintySeconds": 0.02
   },
   {
    "start": 6.32,
    "duration": 0.07,
    "kind": "sinus",
    "qrs": 6.434,
    "relation": "conducted",
    "uncertaintySeconds": 0.02
   },
   {
    "start": 6.856,
    "duration": 0.07,
    "kind": "sinus",
    "qrs": 6.972,
    "relation": "conducted",
    "uncertaintySeconds": 0.02
   },
   {
    "start": 7.396,
    "duration": 0.076,
    "kind": "sinus",
    "qrs": 7.508,
    "relation": "conducted",
    "uncertaintySeconds": 0.02
   },
   {
    "start": 7.926,
    "duration": 0.078,
    "kind": "sinus",
    "qrs": 8.042,
    "relation": "conducted",
    "uncertaintySeconds": 0.02
   },
   {
    "start": 8.46,
    "duration": 0.062,
    "kind": "sinus",
    "qrs": 8.57,
    "relation": "conducted",
    "uncertaintySeconds": 0.02
   },
   {
    "start": 8.99,
    "duration": 0.064,
    "kind": "sinus",
    "qrs": 9.102,
    "relation": "conducted",
    "uncertaintySeconds": 0.02
   },
   {
    "start": 9.522,
    "duration": 0.056,
    "kind": "sinus",
    "qrs": 9.638,
    "relation": "conducted",
    "uncertaintySeconds": 0.02
   }
  ],
  "ventricles": [
   {
    "start": 0.092,
    "duration": 0.072,
    "kind": "interpreted",
    "uncertaintySeconds": 0.02
   },
   {
    "start": 0.616,
    "duration": 0.07,
    "kind": "interpreted",
    "uncertaintySeconds": 0.02
   },
   {
    "start": 1.128,
    "duration": 0.086,
    "kind": "interpreted",
    "uncertaintySeconds": 0.02
   },
   {
    "start": 1.668,
    "duration": 0.072,
    "kind": "interpreted",
    "uncertaintySeconds": 0.02
   },
   {
    "start": 2.2,
    "duration": 0.066,
    "kind": "interpreted",
    "uncertaintySeconds": 0.02
   },
   {
    "start": 2.702,
    "duration": 0.092,
    "kind": "interpreted",
    "uncertaintySeconds": 0.02
   },
   {
    "start": 3.25,
    "duration": 0.076,
    "kind": "interpreted",
    "uncertaintySeconds": 0.02
   },
   {
    "start": 3.78,
    "duration": 0.07,
    "kind": "interpreted",
    "uncertaintySeconds": 0.02
   },
   {
    "start": 4.306,
    "duration": 0.07,
    "kind": "interpreted",
    "uncertaintySeconds": 0.02
   },
   {
    "start": 4.838,
    "duration": 0.07,
    "kind": "interpreted",
    "uncertaintySeconds": 0.02
   },
   {
    "start": 5.348,
    "duration": 0.088,
    "kind": "interpreted",
    "uncertaintySeconds": 0.02
   },
   {
    "start": 5.894,
    "duration": 0.072,
    "kind": "interpreted",
    "uncertaintySeconds": 0.02
   },
   {
    "start": 6.434,
    "duration": 0.086,
    "kind": "interpreted",
    "uncertaintySeconds": 0.02
   },
   {
    "start": 6.972,
    "duration": 0.082,
    "kind": "interpreted",
    "uncertaintySeconds": 0.02
   },
   {
    "start": 7.508,
    "duration": 0.072,
    "kind": "interpreted",
    "uncertaintySeconds": 0.02
   },
   {
    "start": 8.042,
    "duration": 0.084,
    "kind": "interpreted",
    "uncertaintySeconds": 0.02
   },
   {
    "start": 8.57,
    "duration": 0.076,
    "kind": "interpreted",
    "uncertaintySeconds": 0.02
   },
   {
    "start": 9.102,
    "duration": 0.074,
    "kind": "interpreted",
    "uncertaintySeconds": 0.02
   },
   {
    "start": 9.638,
    "duration": 0.068,
    "kind": "interpreted",
    "uncertaintySeconds": 0.02
   }
  ],
  "atrialAssessment": "sinus-interpreted",
  "uncertainRanges": [
   [
    0,
    0.05
   ],
   [
    9.9,
    10
   ]
  ],
  "note": "P и QRS идут в собственной частой последовательности записи. Ошибочно раннее начало QRS около 4,33 с исправлено по 12 отведениям; предшествующий P размечен после исправления. Начальный P обрезан и не дорисован.",
  "remaining": [],
  "evidence": {
   "eventSource": "Visually reviewed approximate supports of the actual patient trace; no inferred P clock",
   "anatomicalTimings": "Illustrative, not invasively measured",
   "reviewMethod": "agent visual review of all P/QRS tiles, all12 lead edges and focused boundary views; approximate educational supports, not expert adjudication",
   "reviewAssets": [
    "ptb-00698-qrs-candidates.png",
    "ptb-00698-p-candidates.png",
    "ptb-00698-edges-all12.png",
    "ptb-00698-boundary-focus.png"
   ]
  }
 },
 "ptb-02952": {
  "recordId": "ptb-02952",
  "kind": "patient-interpreted",
  "status": "trace-reviewed",
  "recordSha256": "5582f3a3d54e5d507c22d31833dbb4143b6bc73cc8268e4085d11de51a98eee5",
  "signalSha256": "f469e9ab4fd4684620f98e34a23b034febb60f05d28d7be1960f847486bbe637",
  "duration": 10,
  "scenario": "normal",
  "ventricularMechanism": null,
  "atrialVisibility": [],
  "timingUncertaintySeconds": 0.03,
  "pDuration": 0.08,
  "atria": [
   {
    "start": 0.024,
    "duration": 0.066,
    "kind": "sinus",
    "qrs": 0.162,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 0.6,
    "duration": 0.078,
    "kind": "sinus",
    "qrs": 0.752,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 1.19,
    "duration": 0.084,
    "kind": "sinus",
    "qrs": 1.348,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 1.786,
    "duration": 0.08,
    "kind": "sinus",
    "qrs": 1.944,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 2.38,
    "duration": 0.094,
    "kind": "sinus",
    "qrs": 2.542,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 2.962,
    "duration": 0.108,
    "kind": "sinus",
    "qrs": 3.134,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 3.554,
    "duration": 0.102,
    "kind": "sinus",
    "qrs": 3.718,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 4.148,
    "duration": 0.088,
    "kind": "sinus",
    "qrs": 4.308,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 4.744,
    "duration": 0.088,
    "kind": "sinus",
    "qrs": 4.9,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 5.336,
    "duration": 0.092,
    "kind": "sinus",
    "qrs": 5.502,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 5.922,
    "duration": 0.088,
    "kind": "sinus",
    "qrs": 6.082,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 6.508,
    "duration": 0.084,
    "kind": "sinus",
    "qrs": 6.67,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 7.102,
    "duration": 0.084,
    "kind": "sinus",
    "qrs": 7.264,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 7.7,
    "duration": 0.09,
    "kind": "sinus",
    "qrs": 7.858,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 8.284,
    "duration": 0.092,
    "kind": "sinus",
    "qrs": 8.444,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 8.874,
    "duration": 0.084,
    "kind": "sinus",
    "qrs": 9.034,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 9.468,
    "duration": 0.088,
    "kind": "sinus",
    "qrs": 9.614,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   }
  ],
  "ventricles": [
   {
    "start": 0.162,
    "duration": 0.056,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 0.752,
    "duration": 0.052,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 1.348,
    "duration": 0.048,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 1.944,
    "duration": 0.05,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 2.542,
    "duration": 0.052,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 3.134,
    "duration": 0.052,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 3.718,
    "duration": 0.05,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 4.308,
    "duration": 0.05,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 4.9,
    "duration": 0.056,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 5.502,
    "duration": 0.052,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 6.082,
    "duration": 0.052,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 6.67,
    "duration": 0.048,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 7.264,
    "duration": 0.046,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 7.858,
    "duration": 0.05,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 8.444,
    "duration": 0.058,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 9.034,
    "duration": 0.05,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 9.614,
    "duration": 0.081,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   }
  ],
  "atrialAssessment": "sinus-interpreted",
  "uncertainRanges": [
   [
    9.9,
    10
   ]
  ],
  "note": "P и их связи с QRS просмотрены отдельно. Поиск P расширен, чтобы не отрезать раннюю часть волн; начальный P размечен по видимому фрагменту. Конец последнего QRS зашумлён в I/aVR, поэтому временная неопределённость увеличена примерно до 0,03 с.",
  "remaining": [],
  "evidence": {
   "eventSource": "Visually reviewed approximate supports of the actual patient trace; no inferred P clock",
   "anatomicalTimings": "Illustrative, not invasively measured",
   "reviewMethod": "agent visual review of all P/QRS tiles, all12 lead edges and focused boundary views; approximate educational supports, not expert adjudication",
   "reviewAssets": [
    "ptb-02952-qrs-candidates.png",
    "ptb-02952-p-candidates.png",
    "ptb-02952-edges-all12.png",
    "ptb-02952-boundary-focus.png"
   ]
  }
 },
 "ptb-00959": {
  "recordId": "ptb-00959",
  "kind": "patient-interpreted",
  "status": "trace-reviewed",
  "recordSha256": "d03bba71dbf4e1c47ec9e3b2e07964c00692663f366268bfd5eae2bc2ee060ce",
  "signalSha256": "be6071d5222ad728b9f8f5ab8809a021be82524943f8926d4adbecd5ba1ef370",
  "duration": 10,
  "scenario": "av3",
  "ventricularMechanism": "independent-unlocalized",
  "atrialVisibility": [
   {
    "from": 2.766,
    "to": 2.894,
    "reason": "P end overlaps QRS"
   },
   {
    "from": 5.754,
    "to": 5.88,
    "reason": "P end overlaps QRS"
   },
   {
    "from": 8.728,
    "to": 8.868,
    "reason": "P end overlaps QRS"
   }
  ],
  "timingUncertaintySeconds": 0.03,
  "pDuration": 0.08,
  "atria": [
   {
    "start": 0.328,
    "duration": 0.118,
    "endCensored": false,
    "kind": "sinus",
    "qrs": null,
    "relation": "dissociated",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 0.914,
    "duration": 0.13,
    "endCensored": false,
    "kind": "sinus",
    "qrs": null,
    "relation": "dissociated",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 1.522,
    "duration": 0.128,
    "endCensored": false,
    "kind": "sinus",
    "qrs": null,
    "relation": "dissociated",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 2.108,
    "duration": 0.136,
    "endCensored": false,
    "kind": "sinus",
    "qrs": null,
    "relation": "dissociated",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 2.696,
    "duration": 0.07,
    "endCensored": true,
    "kind": "sinus",
    "qrs": null,
    "relation": "dissociated",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 3.304,
    "duration": 0.142,
    "endCensored": false,
    "kind": "sinus",
    "qrs": null,
    "relation": "dissociated",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 3.908,
    "duration": 0.132,
    "endCensored": false,
    "kind": "sinus",
    "qrs": null,
    "relation": "dissociated",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 4.512,
    "duration": 0.138,
    "endCensored": false,
    "kind": "sinus",
    "qrs": null,
    "relation": "dissociated",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 5.102,
    "duration": 0.112,
    "endCensored": false,
    "kind": "sinus",
    "qrs": null,
    "relation": "dissociated",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 5.688,
    "duration": 0.066,
    "endCensored": true,
    "kind": "sinus",
    "qrs": null,
    "relation": "dissociated",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 6.294,
    "duration": 0.146,
    "endCensored": false,
    "kind": "sinus",
    "qrs": null,
    "relation": "dissociated",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 6.892,
    "duration": 0.142,
    "endCensored": false,
    "kind": "sinus",
    "qrs": null,
    "relation": "dissociated",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 7.492,
    "duration": 0.136,
    "endCensored": false,
    "kind": "sinus",
    "qrs": null,
    "relation": "dissociated",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 8.09,
    "duration": 0.124,
    "endCensored": false,
    "kind": "sinus",
    "qrs": null,
    "relation": "dissociated",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 8.666,
    "duration": 0.062,
    "endCensored": true,
    "kind": "sinus",
    "qrs": null,
    "relation": "dissociated",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 9.286,
    "duration": 0.138,
    "endCensored": false,
    "kind": "sinus",
    "qrs": null,
    "relation": "dissociated",
    "uncertaintySeconds": 0.03
   }
  ],
  "ventricles": [
   {
    "start": 1.286,
    "duration": 0.118,
    "kind": "interpreted",
    "uncertaintySeconds": 0.025
   },
   {
    "start": 2.778,
    "duration": 0.116,
    "kind": "interpreted",
    "uncertaintySeconds": 0.025
   },
   {
    "start": 4.248,
    "duration": 0.124,
    "kind": "interpreted",
    "uncertaintySeconds": 0.025
   },
   {
    "start": 5.766,
    "duration": 0.114,
    "kind": "interpreted",
    "uncertaintySeconds": 0.025
   },
   {
    "start": 7.258,
    "duration": 0.116,
    "kind": "interpreted",
    "uncertaintySeconds": 0.025
   },
   {
    "start": 8.736,
    "duration": 0.132,
    "kind": "interpreted",
    "uncertaintySeconds": 0.025
   }
  ],
  "atrialAssessment": "sinus-with-av-dissociation",
  "uncertainRanges": [
   [
    9.9,
    10
   ]
  ],
  "note": "Предсердные P и желудочковые QRS размечены независимо: 13 различимых P и три видимых начала P, концы которых перекрыты QRS. Скрытые концы не достроены по часам. Красная метка обозначает отсутствие АВ-связи, а не доказанное место блока; точный уровень замещающего источника не установлен, поэтому QRS показаны общей подсветкой желудочков.",
  "remaining": [],
  "evidence": {
   "eventSource": "Visually reviewed approximate supports of the actual patient trace; no inferred P clock",
   "anatomicalTimings": "Illustrative, not invasively measured",
   "reviewMethod": "agent visual review of independent raw II/aVR/V1 strips, each of16 observed P supports, six QRS cutouts and all12 lead edges; no fitted P clock; approximate educational review, not expert adjudication",
   "reviewAssets": [
    "ptb-00959-qrs-candidates.png",
    "ptb-00959-edges-all12.png",
    "ptb-00959-independent-p-raw-1.png",
    "ptb-00959-independent-p-raw-2.png",
    "ptb-00959-independent-p-raw-3.png",
    "ptb-00959-p-supports-review.png"
   ]
  }
 },
 "ptb-00613": {
  "recordId": "ptb-00613",
  "kind": "patient-interpreted",
  "status": "trace-reviewed",
  "recordSha256": "e868642f6dc8f763ad9e90fe506df57e561c1acf006b29f6eb619c48696ac35b",
  "signalSha256": "d34ea3e7d7831fc91d46c946882026728be86ae698281269e60da3660a5f4ccd",
  "duration": 10,
  "scenario": "normal",
  "ventricularMechanism": null,
  "atrialVisibility": [],
  "timingUncertaintySeconds": 0.03,
  "pDuration": 0.08,
  "atria": [
   {
    "start": 0.846,
    "duration": 0.128,
    "kind": "sinus",
    "qrs": 1.026,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 1.73,
    "duration": 0.132,
    "kind": "sinus",
    "qrs": 1.91,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 2.626,
    "duration": 0.122,
    "kind": "sinus",
    "qrs": 2.802,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 3.512,
    "duration": 0.124,
    "kind": "sinus",
    "qrs": 3.684,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 4.39,
    "duration": 0.12,
    "kind": "sinus",
    "qrs": 4.564,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 5.282,
    "duration": 0.126,
    "kind": "sinus",
    "qrs": 5.466,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 6.204,
    "duration": 0.102,
    "kind": "sinus",
    "qrs": 6.368,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 7.096,
    "duration": 0.108,
    "kind": "sinus",
    "qrs": 7.258,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 7.996,
    "duration": 0.108,
    "kind": "sinus",
    "qrs": 8.154,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 8.884,
    "duration": 0.12,
    "kind": "sinus",
    "qrs": 9.058,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   }
  ],
  "ventricles": [
   {
    "start": 0.14,
    "duration": 0.068,
    "kind": "interpreted",
    "uncertaintySeconds": 0.025
   },
   {
    "start": 1.026,
    "duration": 0.068,
    "kind": "interpreted",
    "uncertaintySeconds": 0.025
   },
   {
    "start": 1.91,
    "duration": 0.068,
    "kind": "interpreted",
    "uncertaintySeconds": 0.025
   },
   {
    "start": 2.802,
    "duration": 0.066,
    "kind": "interpreted",
    "uncertaintySeconds": 0.025
   },
   {
    "start": 3.684,
    "duration": 0.068,
    "kind": "interpreted",
    "uncertaintySeconds": 0.025
   },
   {
    "start": 4.564,
    "duration": 0.068,
    "kind": "interpreted",
    "uncertaintySeconds": 0.025
   },
   {
    "start": 5.466,
    "duration": 0.066,
    "kind": "interpreted",
    "uncertaintySeconds": 0.025
   },
   {
    "start": 6.368,
    "duration": 0.068,
    "kind": "interpreted",
    "uncertaintySeconds": 0.025
   },
   {
    "start": 7.258,
    "duration": 0.066,
    "kind": "interpreted",
    "uncertaintySeconds": 0.025
   },
   {
    "start": 8.154,
    "duration": 0.068,
    "kind": "interpreted",
    "uncertaintySeconds": 0.025
   },
   {
    "start": 9.058,
    "duration": 0.066,
    "kind": "interpreted",
    "uncertaintySeconds": 0.025
   }
  ],
  "atrialAssessment": "sinus",
  "uncertainRanges": [
   [
    0,
    0.1
   ],
   [
    9.76,
    10
   ]
  ],
  "note": "Небольшие P размечены по собственным кривым в нескольких отведениях; границы приблизительные. Перед QRS около6,37 с окно расширено после просмотра грудных отведений: короткий автоматический кандидат не включал всю волну. Начальная предсердная волна обрезана, поэтому перед первым QRS полный P не придуман. Конечный участок с обработанным плоским хвостом не используется для нового цикла. Путь проведения — учебная интерпретация синусового ритма; изменения ST–T не превращаются в выдуманную блокаду.",
  "remaining": [],
  "evidence": {
   "eventSource": "Visually reviewed approximate supports of the actual patient trace; no inferred P clock",
   "anatomicalTimings": "Illustrative, not invasively measured",
   "reviewMethod": "agent visual review of11 individual QRS in II/V1/V6, raw all12 pre-QRS contexts and all12 recording edges; approximate educational interpretation, not expert adjudication",
   "reviewAssets": [
    "ptb-00613-qrs-candidates.png",
    "ptb-00613-p-candidates.png",
    "ptb-00613-edges-all12.png",
    "ptb-00613-p-all12-1.png",
    "ptb-00613-p-all12-2.png",
    "ptb-00613-p-all12-3.png"
   ]
  }
 },
 "ptb-00827": {
  "recordId": "ptb-00827",
  "kind": "patient-interpreted",
  "status": "trace-reviewed",
  "recordSha256": "79bb9ac23923c35685c5e5ca06ea993d9fce630e854da8a6c1d7ffc490244f1c",
  "signalSha256": "01b6133e73b1c8a6e8d01df6ae32aee45afac08be637c0a40b2b6954e9b6c78b",
  "duration": 10,
  "scenario": "normal",
  "ventricularMechanism": null,
  "atrialVisibility": [],
  "timingUncertaintySeconds": 0.03,
  "pDuration": 0.08,
  "atria": [
   {
    "start": 0.502,
    "duration": 0.11,
    "kind": "sinus",
    "qrs": 0.654,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 1.126,
    "duration": 0.116,
    "kind": "sinus",
    "qrs": 1.27,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 1.738,
    "duration": 0.122,
    "kind": "sinus",
    "qrs": 1.884,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 2.348,
    "duration": 0.124,
    "kind": "sinus",
    "qrs": 2.498,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 2.974,
    "duration": 0.12,
    "kind": "sinus",
    "qrs": 3.12,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 3.586,
    "duration": 0.126,
    "kind": "sinus",
    "qrs": 3.746,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 4.216,
    "duration": 0.122,
    "kind": "sinus",
    "qrs": 4.374,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 4.852,
    "duration": 0.13,
    "kind": "sinus",
    "qrs": 5.002,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 5.474,
    "duration": 0.12,
    "kind": "sinus",
    "qrs": 5.626,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 6.092,
    "duration": 0.128,
    "kind": "sinus",
    "qrs": 6.256,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 6.724,
    "duration": 0.124,
    "kind": "sinus",
    "qrs": 6.88,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 7.344,
    "duration": 0.118,
    "kind": "sinus",
    "qrs": 7.494,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 7.964,
    "duration": 0.122,
    "kind": "sinus",
    "qrs": 8.11,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 8.566,
    "duration": 0.128,
    "kind": "sinus",
    "qrs": 8.722,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 9.186,
    "duration": 0.118,
    "kind": "sinus",
    "qrs": 9.334,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   }
  ],
  "ventricles": [
   {
    "start": 0.038,
    "duration": 0.078,
    "kind": "interpreted",
    "uncertaintySeconds": 0.025
   },
   {
    "start": 0.654,
    "duration": 0.072,
    "kind": "interpreted",
    "uncertaintySeconds": 0.025
   },
   {
    "start": 1.27,
    "duration": 0.072,
    "kind": "interpreted",
    "uncertaintySeconds": 0.025
   },
   {
    "start": 1.884,
    "duration": 0.072,
    "kind": "interpreted",
    "uncertaintySeconds": 0.025
   },
   {
    "start": 2.498,
    "duration": 0.074,
    "kind": "interpreted",
    "uncertaintySeconds": 0.025
   },
   {
    "start": 3.12,
    "duration": 0.072,
    "kind": "interpreted",
    "uncertaintySeconds": 0.025
   },
   {
    "start": 3.746,
    "duration": 0.074,
    "kind": "interpreted",
    "uncertaintySeconds": 0.025
   },
   {
    "start": 4.374,
    "duration": 0.072,
    "kind": "interpreted",
    "uncertaintySeconds": 0.025
   },
   {
    "start": 5.002,
    "duration": 0.072,
    "kind": "interpreted",
    "uncertaintySeconds": 0.025
   },
   {
    "start": 5.626,
    "duration": 0.074,
    "kind": "interpreted",
    "uncertaintySeconds": 0.025
   },
   {
    "start": 6.256,
    "duration": 0.068,
    "kind": "interpreted",
    "uncertaintySeconds": 0.025
   },
   {
    "start": 6.88,
    "duration": 0.072,
    "kind": "interpreted",
    "uncertaintySeconds": 0.025
   },
   {
    "start": 7.494,
    "duration": 0.076,
    "kind": "interpreted",
    "uncertaintySeconds": 0.025
   },
   {
    "start": 8.11,
    "duration": 0.074,
    "kind": "interpreted",
    "uncertaintySeconds": 0.025
   },
   {
    "start": 8.722,
    "duration": 0.072,
    "kind": "interpreted",
    "uncertaintySeconds": 0.025
   },
   {
    "start": 9.334,
    "duration": 0.072,
    "kind": "interpreted",
    "uncertaintySeconds": 0.025
   }
  ],
  "atrialAssessment": "sinus",
  "uncertainRanges": [
   [
    0,
    0.03
   ],
   [
    9.82,
    10
   ]
  ],
  "note": "Нижнебоковые Q и изменения ST–T сохранены как признаки исходной записи; они не используются для выдуманной блокады или точного места повреждения проводящей системы. В начале обнаружен дополнительный QRS около0,04–0,12 с, пропущенный прежним поиском центров. Предшествующий ему P находится вне записи и не дорисован. Остальные P, включая двухфазные грудные компоненты, размечены индивидуально. Конечный переход к плоскому участку не получает нового цикла.",
  "remaining": [],
  "evidence": {
   "eventSource": "Visually reviewed approximate supports of the actual patient trace; no inferred P clock",
   "anatomicalTimings": "Illustrative, not invasively measured",
   "reviewMethod": "agent visual review of each QRS in II/V1/V6, raw all12 pre-QRS windows and all12 edges; approximate educational interpretation, not expert adjudication",
   "reviewAssets": [
    "ptb-00827-qrs-candidates.png",
    "ptb-00827-edges-all12.png",
    "ptb-00827-p-all12-1.png",
    "ptb-00827-p-all12-2.png",
    "ptb-00827-p-all12-3.png",
    "ptb-00827-p-all12-4.png"
   ]
  }
 },
 "ptb-01175": {
  "recordId": "ptb-01175",
  "kind": "patient-interpreted",
  "status": "trace-reviewed",
  "recordSha256": "0455cbc445e3d271cad496c1bc00abffa0ffe027b0f0c244bc32dba9e4769359",
  "signalSha256": "d631d760da5605a561ed2aefd824a7df3dc1626307f2b13b8213c4102f797654",
  "duration": 10,
  "scenario": "normal",
  "ventricularMechanism": null,
  "atrialVisibility": [],
  "timingUncertaintySeconds": 0.03,
  "pDuration": 0.08,
  "atria": [
   {
    "start": 0.43,
    "duration": 0.126,
    "kind": "sinus",
    "qrs": 0.586,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 1.258,
    "duration": 0.122,
    "kind": "sinus",
    "qrs": 1.428,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 2.126,
    "duration": 0.124,
    "kind": "sinus",
    "qrs": 2.286,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 3.018,
    "duration": 0.11,
    "kind": "sinus",
    "qrs": 3.162,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 3.94,
    "duration": 0.078,
    "kind": "sinus",
    "qrs": 4.07,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 4.83,
    "duration": 0.144,
    "kind": "sinus",
    "qrs": 5,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 5.714,
    "duration": 0.13,
    "kind": "sinus",
    "qrs": 5.884,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 6.598,
    "duration": 0.106,
    "kind": "sinus",
    "qrs": 6.736,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 7.436,
    "duration": 0.116,
    "kind": "sinus",
    "qrs": 7.576,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 8.278,
    "duration": 0.13,
    "kind": "sinus",
    "qrs": 8.436,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 9.146,
    "duration": 0.126,
    "kind": "sinus",
    "qrs": 9.306,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   }
  ],
  "ventricles": [
   {
    "start": 0.586,
    "duration": 0.082,
    "kind": "interpreted",
    "uncertaintySeconds": 0.025
   },
   {
    "start": 1.428,
    "duration": 0.08,
    "kind": "interpreted",
    "uncertaintySeconds": 0.025
   },
   {
    "start": 2.286,
    "duration": 0.078,
    "kind": "interpreted",
    "uncertaintySeconds": 0.025
   },
   {
    "start": 3.162,
    "duration": 0.08,
    "kind": "interpreted",
    "uncertaintySeconds": 0.025
   },
   {
    "start": 4.07,
    "duration": 0.078,
    "kind": "interpreted",
    "uncertaintySeconds": 0.025
   },
   {
    "start": 5,
    "duration": 0.082,
    "kind": "interpreted",
    "uncertaintySeconds": 0.025
   },
   {
    "start": 5.884,
    "duration": 0.078,
    "kind": "interpreted",
    "uncertaintySeconds": 0.025
   },
   {
    "start": 6.736,
    "duration": 0.08,
    "kind": "interpreted",
    "uncertaintySeconds": 0.025
   },
   {
    "start": 7.576,
    "duration": 0.08,
    "kind": "interpreted",
    "uncertaintySeconds": 0.025
   },
   {
    "start": 8.436,
    "duration": 0.076,
    "kind": "interpreted",
    "uncertaintySeconds": 0.025
   },
   {
    "start": 9.306,
    "duration": 0.08,
    "kind": "interpreted",
    "uncertaintySeconds": 0.025
   }
  ],
  "atrialAssessment": "sinus",
  "uncertainRanges": [
   [
    9.82,
    10
   ]
  ],
  "note": "Собственные небольшие P сопоставлены с последующими QRS по нескольким отведениям; изменения ST–T не означают придуманного нарушения проведения. Последний короткий выброс II около9,85 с совпадает с переходом к обработанному плоскому хвосту и не принят за новый полный QRS. Границы P/QRS приблизительные, пути внутри сердца показаны как учебная схема.",
  "remaining": [],
  "evidence": {
   "eventSource": "Visually reviewed approximate supports of the actual patient trace; no inferred P clock",
   "anatomicalTimings": "Illustrative, not invasively measured",
   "reviewMethod": "agent visual review of each QRS in II/V1/V6, raw all12 pre-QRS windows and all12 edges; approximate educational interpretation, not expert adjudication",
   "reviewAssets": [
    "ptb-01175-qrs-candidates.png",
    "ptb-01175-edges-all12.png",
    "ptb-01175-p-all12-1.png",
    "ptb-01175-p-all12-2.png",
    "ptb-01175-p-all12-3.png"
   ]
  }
 },
 "ptb-00012": {
  "recordId": "ptb-00012",
  "kind": "patient-interpreted",
  "status": "trace-reviewed",
  "recordSha256": "f3e0521ae31f0a3f9ca6919601a8fb7e6321bf28eb6447b5b5c8a649daf16040",
  "signalSha256": "cde8e9186c0db9facee5351496a38b310f70779d51b00d38a7ea4b13f8c1cac8",
  "duration": 10,
  "scenario": "normal",
  "ventricularMechanism": null,
  "atrialVisibility": [],
  "timingUncertaintySeconds": 0.03,
  "pDuration": 0.08,
  "atria": [
   {
    "start": 1.018,
    "duration": 0.1,
    "kind": "sinus",
    "qrs": 1.15,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 2.286,
    "duration": 0.07,
    "kind": "sinus",
    "qrs": 2.394,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 3.574,
    "duration": 0.102,
    "kind": "sinus",
    "qrs": 3.716,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 4.808,
    "duration": 0.092,
    "kind": "sinus",
    "qrs": 4.926,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 6.014,
    "duration": 0.092,
    "kind": "sinus",
    "qrs": 6.14,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 7.368,
    "duration": 0.08,
    "kind": "sinus",
    "qrs": 7.484,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 8.628,
    "duration": 0.098,
    "kind": "sinus",
    "qrs": 8.764,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   }
  ],
  "ventricles": [
   {
    "start": 1.15,
    "duration": 0.076,
    "kind": "interpreted",
    "uncertaintySeconds": 0.025
   },
   {
    "start": 2.394,
    "duration": 0.072,
    "kind": "interpreted",
    "uncertaintySeconds": 0.025
   },
   {
    "start": 3.716,
    "duration": 0.07,
    "kind": "interpreted",
    "uncertaintySeconds": 0.025
   },
   {
    "start": 4.926,
    "duration": 0.074,
    "kind": "interpreted",
    "uncertaintySeconds": 0.025
   },
   {
    "start": 6.14,
    "duration": 0.068,
    "kind": "interpreted",
    "uncertaintySeconds": 0.025
   },
   {
    "start": 7.484,
    "duration": 0.072,
    "kind": "interpreted",
    "uncertaintySeconds": 0.025
   },
   {
    "start": 8.764,
    "duration": 0.07,
    "kind": "interpreted",
    "uncertaintySeconds": 0.025
   }
  ],
  "atrialAssessment": "sinus",
  "uncertainRanges": [
   [
    0,
    0.13
   ],
   [
    9.8,
    10
   ]
  ],
  "note": "Редкие собственные синусовые циклы сохранены без подставленной средней частоты: P и следующие QRS размечены по нескольким отведениям. В начале QRS уже находится у края записи, его полное начало и предшествующий P не установлены; этот участок не дополнен обычным циклом. Проводящая схема показывает семь последующих полных QRS. Промежуточные анатомические времена условны, границы приблизительны.",
  "remaining": [],
  "evidence": {
   "eventSource": "Visually reviewed approximate supports of the actual patient trace; no inferred P clock",
   "anatomicalTimings": "Illustrative, not invasively measured",
   "reviewMethod": "agent visual review of each QRS in II/V1/V6, raw all12 pre-QRS windows and all12 recording edges; approximate educational interpretation, not expert adjudication",
   "reviewAssets": [
    "ptb-00012-qrs-candidates.png",
    "ptb-00012-edges-all12.png",
    "ptb-00012-p-all12-1.png",
    "ptb-00012-p-all12-2.png"
   ]
  }
 },
 "ptb-00037": {
  "recordId": "ptb-00037",
  "kind": "patient-interpreted",
  "status": "trace-reviewed",
  "recordSha256": "3855b25ae13a6717cd5b787fbc515ca359571539b8aa98762909f33f1c6e18ab",
  "signalSha256": "dc6d2d33265b6fc05e80415d5f2460c3c7d0a3fb8a78229e87a8d4652457e544",
  "duration": 10,
  "scenario": "normal",
  "ventricularMechanism": null,
  "atrialVisibility": [],
  "timingUncertaintySeconds": 0.03,
  "pDuration": 0.08,
  "atria": [
   {
    "start": 0.734,
    "duration": 0.086,
    "kind": "sinus",
    "qrs": 0.84,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 1.772,
    "duration": 0.09,
    "kind": "sinus",
    "qrs": 1.898,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 2.808,
    "duration": 0.098,
    "kind": "sinus",
    "qrs": 2.934,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 3.876,
    "duration": 0.1,
    "kind": "sinus",
    "qrs": 4.006,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 4.938,
    "duration": 0.094,
    "kind": "sinus",
    "qrs": 5.056,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 5.976,
    "duration": 0.094,
    "kind": "sinus",
    "qrs": 6.108,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 6.826,
    "duration": 0.092,
    "kind": "sinus",
    "qrs": 6.946,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 7.834,
    "duration": 0.118,
    "kind": "sinus",
    "qrs": 7.986,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 8.936,
    "duration": 0.122,
    "kind": "sinus",
    "qrs": 9.084,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   }
  ],
  "ventricles": [
   {
    "start": 0.84,
    "duration": 0.07,
    "kind": "interpreted",
    "uncertaintySeconds": 0.025
   },
   {
    "start": 1.898,
    "duration": 0.068,
    "kind": "interpreted",
    "uncertaintySeconds": 0.025
   },
   {
    "start": 2.934,
    "duration": 0.068,
    "kind": "interpreted",
    "uncertaintySeconds": 0.025
   },
   {
    "start": 4.006,
    "duration": 0.07,
    "kind": "interpreted",
    "uncertaintySeconds": 0.025
   },
   {
    "start": 5.056,
    "duration": 0.068,
    "kind": "interpreted",
    "uncertaintySeconds": 0.025
   },
   {
    "start": 6.108,
    "duration": 0.07,
    "kind": "interpreted",
    "uncertaintySeconds": 0.025
   },
   {
    "start": 6.946,
    "duration": 0.07,
    "kind": "interpreted",
    "uncertaintySeconds": 0.025
   },
   {
    "start": 7.986,
    "duration": 0.068,
    "kind": "interpreted",
    "uncertaintySeconds": 0.025
   },
   {
    "start": 9.084,
    "duration": 0.068,
    "kind": "interpreted",
    "uncertaintySeconds": 0.025
   }
  ],
  "atrialAssessment": "sinus",
  "uncertainRanges": [
   [
    9.9,
    10
   ]
  ],
  "note": "Собственные интервалы между синусовыми циклами неодинаковы; они не выровнены по среднему R–R. Девять P и QRS размечены индивидуально, с опорой на несколько отведений из-за помех в части конечностных каналов. Укороченный цикл около6,95 с не подменён пропущенным или лишним импульсом. Источник отмечает синусовую аритмию; фаза дыхания по этой ЭКГ не измерена. Пути внутри сердца — учебная интерпретация.",
  "remaining": [],
  "evidence": {
   "eventSource": "Visually reviewed approximate supports of the actual patient trace; no inferred P clock",
   "anatomicalTimings": "Illustrative, not invasively measured",
   "reviewMethod": "agent visual review of each QRS in II/V1/V6, raw all12 pre-QRS windows and all12 recording edges; approximate educational interpretation, not expert adjudication",
   "reviewAssets": [
    "ptb-00037-qrs-candidates.png",
    "ptb-00037-edges-all12.png",
    "ptb-00037-p-all12-1.png",
    "ptb-00037-p-all12-2.png",
    "ptb-00037-p-all12-3.png"
   ]
  }
 },
 "ptb-00286": {
  "recordId": "ptb-00286",
  "kind": "patient-interpreted",
  "status": "trace-reviewed",
  "recordSha256": "1ad0e8c04c73d625bb6a2a04662698f93ba5a863e1e395ff333b54463553584c",
  "signalSha256": "a7602ea2777e93b9e0c140f3e6e24aa22ad6b2a32c4dbbef86cc24ede3a25ac1",
  "duration": 10,
  "scenario": "lbbb",
  "ventricularMechanism": null,
  "atrialVisibility": [],
  "timingUncertaintySeconds": 0.03,
  "pDuration": 0.08,
  "atria": [
   {
    "start": 0.794,
    "duration": 0.092,
    "kind": "sinus",
    "qrs": 0.974,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 1.904,
    "duration": 0.118,
    "kind": "sinus",
    "qrs": 2.1,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 3.018,
    "duration": 0.12,
    "kind": "sinus",
    "qrs": 3.212,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 4.12,
    "duration": 0.1,
    "kind": "sinus",
    "qrs": 4.3,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 5.224,
    "duration": 0.094,
    "kind": "sinus",
    "qrs": 5.334,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 6.316,
    "duration": 0.108,
    "kind": "sinus",
    "qrs": 6.492,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 7.414,
    "duration": 0.096,
    "kind": "sinus",
    "qrs": 7.574,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 8.51,
    "duration": 0.096,
    "kind": "sinus",
    "qrs": 8.674,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 9.62,
    "duration": 0.102,
    "kind": "sinus",
    "qrs": null,
    "relation": "unresolved",
    "uncertaintySeconds": 0.03
   }
  ],
  "ventricles": [
   {
    "start": 0.974,
    "duration": 0.144,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 2.1,
    "duration": 0.14,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 3.212,
    "duration": 0.142,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 4.3,
    "duration": 0.142,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 5.334,
    "duration": 0.142,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 6.492,
    "duration": 0.162,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 7.574,
    "duration": 0.144,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 8.674,
    "duration": 0.142,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   }
  ],
  "atrialAssessment": "sinus",
  "uncertainRanges": [
   [
    0,
    0.16
   ],
   [
    9.76,
    10
   ]
  ],
  "note": "Показательный признак этой записи — широкие изменённые QRS при исходной аннотации блокады левой ножки. Схема сохраняет восемь полных комплексов и их собственные предсердные предшественники; границы P проверены в нескольких отведениях из-за помех в отдельных конечностных каналах. Начальный QRS уже обрезан, а последний переходит в обработанный хвост; полные циклы на этих краях не достроены. Последний различимый P сохранён без выдуманного полного QRS или ложной АВ-блокады. Учебный путь идёт по правой ножке и затем к запаздывающему левому желудочку; промежуточные времена не измерены инвазивно.",
  "remaining": [],
  "evidence": {
   "eventSource": "Visually reviewed approximate supports of the actual patient trace; no inferred P clock",
   "anatomicalTimings": "Illustrative, not invasively measured",
   "reviewMethod": "agent visual review of original all12 full10s trace, eight complete wide QRS supports, raw all12 pre-QRS windows and all12 edges; approximate educational interpretation, not expert adjudication",
   "reviewAssets": [
    "ptb-00286-all-10s.png",
    "ptb-00286-qrs-candidates.png",
    "ptb-00286-edges-all12.png",
    "ptb-00286-p-all12-1.png",
    "ptb-00286-p-all12-2.png",
    "ptb-00286-p-all12-3.png"
   ]
  }
 },
 "ptb-14009": {
  "recordId": "ptb-14009",
  "kind": "patient-interpreted",
  "status": "trace-reviewed",
  "recordSha256": "7a9887fe5bfd369956bb49b872131fc152ec0f2529a7321104f9f1b3674a49c0",
  "signalSha256": "d8eb87c89ba62f443d9e76a13a3b7ed7df05a34b54c44255758d34ef246d7577",
  "duration": 10,
  "scenario": "mobitz1",
  "ventricularMechanism": null,
  "atrialVisibility": [],
  "timingUncertaintySeconds": 0.03,
  "pDuration": 0.08,
  "atria": [
   {
    "start": 0.398,
    "duration": 0.104,
    "kind": "sinus",
    "qrs": 0.658,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 1.018,
    "duration": 0.11,
    "kind": "sinus",
    "qrs": 1.326,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 1.658,
    "duration": 0.112,
    "kind": "sinus",
    "qrs": 1.986,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 2.304,
    "duration": 0.106,
    "kind": "sinus",
    "qrs": 2.616,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 2.922,
    "duration": 0.104,
    "kind": "sinus",
    "qrs": 3.264,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 3.548,
    "duration": 0.11,
    "kind": "sinus",
    "qrs": 3.898,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 4.182,
    "duration": 0.112,
    "kind": "sinus",
    "qrs": null,
    "relation": "blocked",
    "blockedUntil": 4.8,
    "uncertaintySeconds": 0.03
   },
   {
    "start": 4.8,
    "duration": 0.112,
    "kind": "sinus",
    "qrs": 5.038,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 5.412,
    "duration": 0.106,
    "kind": "sinus",
    "qrs": 5.7,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 6.032,
    "duration": 0.1,
    "kind": "sinus",
    "qrs": 6.344,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 6.662,
    "duration": 0.104,
    "kind": "sinus",
    "qrs": 6.978,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 7.278,
    "duration": 0.104,
    "kind": "sinus",
    "qrs": 7.598,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 7.882,
    "duration": 0.108,
    "kind": "sinus",
    "qrs": 8.232,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 8.51,
    "duration": 0.106,
    "kind": "sinus",
    "qrs": null,
    "relation": "blocked",
    "blockedUntil": 9.112,
    "uncertaintySeconds": 0.03
   },
   {
    "start": 9.112,
    "duration": 0.106,
    "kind": "sinus",
    "qrs": 9.354,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   }
  ],
  "ventricles": [
   {
    "start": 0.658,
    "duration": 0.072,
    "kind": "interpreted",
    "uncertaintySeconds": 0.02
   },
   {
    "start": 1.326,
    "duration": 0.068,
    "kind": "interpreted",
    "uncertaintySeconds": 0.02
   },
   {
    "start": 1.986,
    "duration": 0.064,
    "kind": "interpreted",
    "uncertaintySeconds": 0.02
   },
   {
    "start": 2.616,
    "duration": 0.07,
    "kind": "interpreted",
    "uncertaintySeconds": 0.02
   },
   {
    "start": 3.264,
    "duration": 0.062,
    "kind": "interpreted",
    "uncertaintySeconds": 0.02
   },
   {
    "start": 3.898,
    "duration": 0.064,
    "kind": "interpreted",
    "uncertaintySeconds": 0.02
   },
   {
    "start": 5.038,
    "duration": 0.072,
    "kind": "interpreted",
    "uncertaintySeconds": 0.02
   },
   {
    "start": 5.7,
    "duration": 0.06,
    "kind": "interpreted",
    "uncertaintySeconds": 0.02
   },
   {
    "start": 6.344,
    "duration": 0.056,
    "kind": "interpreted",
    "uncertaintySeconds": 0.02
   },
   {
    "start": 6.978,
    "duration": 0.06,
    "kind": "interpreted",
    "uncertaintySeconds": 0.02
   },
   {
    "start": 7.598,
    "duration": 0.072,
    "kind": "interpreted",
    "uncertaintySeconds": 0.02
   },
   {
    "start": 8.232,
    "duration": 0.068,
    "kind": "interpreted",
    "uncertaintySeconds": 0.02
   },
   {
    "start": 9.354,
    "duration": 0.07,
    "kind": "interpreted",
    "uncertaintySeconds": 0.02
   }
  ],
  "atrialAssessment": "sinus",
  "uncertainRanges": [
   [
    9.76,
    10
   ]
  ],
  "note": "Выбран более показательный пример вместо зашумлённого PTB-01222. Видны группы с увеличением P–Q в целом и два P без последующего QRS; после паузы P–Q вновь короче. Небольшие различия соседних приблизительных границ не превращаются в точные ключи измерений. Размечены15 P и13 QRS; P на фоне T проверены в нескольких отведениях, особенно V1. Красная метка обозначает непроведение, а не доказанный анатомический уровень блока. Обработанный конец после9,76 с не достроен.",
  "remaining": [],
  "evidence": {
   "eventSource": "Visually reviewed approximate supports of the actual patient trace; no inferred P clock",
   "anatomicalTimings": "Illustrative, not invasively measured",
   "reviewMethod": "agent visual comparison of original all12 trace, five continuous strips, each of13 QRS and15 P supports in all12 leads; source MobitzI annotation; approximate educational interpretation, not expert adjudication",
   "reviewAssets": [
    "ptb-14009-candidate-all12.png",
    "ptb-14009-candidate-continuous-1.png",
    "ptb-14009-candidate-continuous-2.png",
    "ptb-14009-candidate-continuous-3.png",
    "ptb-14009-candidate-continuous-4.png",
    "ptb-14009-candidate-continuous-5.png",
    "ptb-14009-p-review-1.png",
    "ptb-14009-p-review-2.png",
    "ptb-14009-p-review-3.png",
    "ptb-14009-p-review-4.png",
    "ptb-14009-qrs-review-1.png",
    "ptb-14009-qrs-review-2.png",
    "ptb-14009-qrs-review-3.png",
    "ptb-14009-qrs-review-4.png"
   ]
  }
 },
 "ptb-00041": {
  "recordId": "ptb-00041",
  "kind": "patient-interpreted",
  "status": "trace-reviewed",
  "recordSha256": "63f9b4bcd724af592b35ec3063d492d52b8d1f7b292ff6734e1475f48749cfac",
  "signalSha256": "3d80c010ee6609bd27b5ced90ae2804c6dea3e8413805116c2c5df87de04cc03",
  "duration": 10,
  "scenario": "lafb",
  "ventricularMechanism": null,
  "atrialVisibility": [],
  "timingUncertaintySeconds": 0.03,
  "pDuration": 0.08,
  "atria": [
   {
    "start": 0.54,
    "duration": 0.11,
    "kind": "sinus",
    "qrs": 0.706,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 1.376,
    "duration": 0.102,
    "kind": "sinus",
    "qrs": 1.538,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 2.214,
    "duration": 0.104,
    "kind": "sinus",
    "qrs": 2.376,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 3.046,
    "duration": 0.104,
    "kind": "sinus",
    "qrs": 3.214,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 3.872,
    "duration": 0.106,
    "kind": "sinus",
    "qrs": 4.044,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 4.704,
    "duration": 0.104,
    "kind": "sinus",
    "qrs": 4.876,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 5.528,
    "duration": 0.106,
    "kind": "sinus",
    "qrs": 5.698,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 6.338,
    "duration": 0.112,
    "kind": "sinus",
    "qrs": 6.508,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 7.156,
    "duration": 0.108,
    "kind": "sinus",
    "qrs": 7.326,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 7.988,
    "duration": 0.11,
    "kind": "sinus",
    "qrs": 8.15,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 8.786,
    "duration": 0.116,
    "kind": "sinus",
    "qrs": 8.956,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 9.626,
    "duration": 0.104,
    "kind": "sinus",
    "qrs": 9.794,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   }
  ],
  "ventricles": [
   {
    "start": 0.706,
    "duration": 0.092,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 1.538,
    "duration": 0.092,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 2.376,
    "duration": 0.086,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 3.214,
    "duration": 0.092,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 4.044,
    "duration": 0.086,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 4.876,
    "duration": 0.086,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 5.698,
    "duration": 0.088,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 6.508,
    "duration": 0.086,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 7.326,
    "duration": 0.084,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 8.15,
    "duration": 0.088,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 8.956,
    "duration": 0.092,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 9.794,
    "duration": 0.09,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   }
  ],
  "atrialAssessment": "sinus",
  "uncertainRanges": [
   [
    9.9,
    10
   ]
  ],
  "note": "Показательная картина блокады передней ветви: выраженная левая ось, qR в aVL и rS в нижних отведениях при относительно узком QRS. Размечены 12 собственных P и QRS; помехи отдельных конечностных каналов сопоставлены с II и грудными отведениями. АВ-связь 1:1 сохранена. По Мурашко–Струтынскому (с. 212–213) схема показывает проведение по сохранённой задней ветви, раннее возбуждение нижнезадней и более позднее переднебоковой области левого желудочка через межветвевые связи. Пути на плоской проекции и доли времени условные, не измеренная карта пациента. Полная блокада левой ножки и переход от правого желудочка здесь не подставлены. Обработанный край после 9,90 с исключён.",
  "remaining": [],
  "evidence": {
   "eventSource": "Visually reviewed approximate supports of the actual patient trace; no inferred P clock",
   "anatomicalTimings": "Illustrative, not invasively measured",
   "reviewMethod": "Agent visual educational review of original full12 trace, all twelve individual QRS, twelve raw all12 pre-QRS contexts and both record edges; not expert adjudication",
   "reviewAssets": [
    "ptb-00041-all-10s.png",
    "ptb-00041-qrs-candidates.png",
    "ptb-00041-edges-all12.png",
    "ptb-00041-p-all12-1.png",
    "ptb-00041-p-all12-2.png",
    "ptb-00041-p-all12-3.png"
   ]
  }
 },
 "ptb-07419": {
  "recordId": "ptb-07419",
  "kind": "patient-interpreted",
  "status": "trace-reviewed",
  "recordSha256": "6f1fb51e7d73bed0c0a4491ce19d59d669b8c066ccc7bcda6196a3777ff92962",
  "signalSha256": "4055798cc0cf45e9efed3c64b0e5607159114e19bb6619651e3d1f101fadf274",
  "duration": 10,
  "scenario": "lpfb",
  "ventricularMechanism": null,
  "atrialVisibility": [],
  "timingUncertaintySeconds": 0.03,
  "pDuration": 0.08,
  "atria": [
   {
    "start": 0.346,
    "duration": 0.092,
    "kind": "sinus",
    "qrs": 0.504,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 1.17,
    "duration": 0.14,
    "kind": "sinus",
    "qrs": 1.366,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 2.054,
    "duration": 0.106,
    "kind": "sinus",
    "qrs": 2.204,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 2.882,
    "duration": 0.086,
    "kind": "sinus",
    "qrs": 3.012,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 3.608,
    "duration": 0.098,
    "kind": "sinus",
    "qrs": 3.75,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 4.306,
    "duration": 0.078,
    "kind": "sinus",
    "qrs": 4.444,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 5.016,
    "duration": 0.094,
    "kind": "sinus",
    "qrs": 5.15,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 5.736,
    "duration": 0.088,
    "kind": "sinus",
    "qrs": 5.882,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 6.444,
    "duration": 0.092,
    "kind": "sinus",
    "qrs": 6.598,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 7.158,
    "duration": 0.106,
    "kind": "sinus",
    "qrs": 7.322,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 7.88,
    "duration": 0.098,
    "kind": "sinus",
    "qrs": 8.044,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 8.606,
    "duration": 0.112,
    "kind": "sinus",
    "qrs": 8.778,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 9.386,
    "duration": 0.1,
    "kind": "sinus",
    "qrs": 9.56,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   }
  ],
  "ventricles": [
   {
    "start": 0.504,
    "duration": 0.084,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 1.366,
    "duration": 0.086,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 2.204,
    "duration": 0.086,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 3.012,
    "duration": 0.09,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 3.75,
    "duration": 0.088,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 4.444,
    "duration": 0.086,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 5.15,
    "duration": 0.09,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 5.882,
    "duration": 0.088,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 6.598,
    "duration": 0.088,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 7.322,
    "duration": 0.092,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 8.044,
    "duration": 0.088,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 8.778,
    "duration": 0.086,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 9.56,
    "duration": 0.09,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   }
  ],
  "atrialAssessment": "sinus",
  "uncertainRanges": [
   [
    9.9,
    10
   ]
  ],
  "note": "Более чистый пример вместо PTB-00032 с дрейфом и выраженными помехами. Видны13 последовательностей P–QRS, относительно узкий QRS, rS в I/aVL и qR в нижних отведениях с правой осью. Исходный отчёт указывает блокаду задней ветви; по Мурашко–Струтынскому (с.214–215) правую ось нельзя считать достаточным доказательством без исключения иных причин. Схема иллюстрирует сохранённую переднюю ветвь, раннее возбуждение передневерхней и позднее нижнезадней области через межветвевые связи. Плоская проекция и промежуточные времена не измерены у пациента. P и QRS привязаны к собственному сигналу; обработанный конец после9,90с исключён.",
  "remaining": [],
  "evidence": {
   "eventSource": "Visually reviewed approximate supports of the actual patient trace; no inferred P clock",
   "anatomicalTimings": "Illustrative, not invasively measured",
   "reviewMethod": "Agent visual educational review of original12 leads, five continuous strips,13 individual QRS and13 P supports across12 leads; derivative starts corrected to include visible early components; approximate, not expert adjudication",
   "reviewAssets": [
    "ptb-07419-candidate-all12.png",
    "ptb-07419-candidate-continuous-1.png",
    "ptb-07419-candidate-continuous-2.png",
    "ptb-07419-candidate-continuous-3.png",
    "ptb-07419-candidate-continuous-4.png",
    "ptb-07419-candidate-continuous-5.png",
    "ptb-07419-p-review-1.png",
    "ptb-07419-p-review-2.png",
    "ptb-07419-p-review-3.png",
    "ptb-07419-p-review-4.png",
    "ptb-07419-qrs-review-1.png",
    "ptb-07419-qrs-review-2.png",
    "ptb-07419-qrs-review-3.png",
    "ptb-07419-qrs-review-4.png"
   ]
  }
 },
 "ptb-02145": {
  "recordId": "ptb-02145",
  "kind": "patient-interpreted",
  "status": "trace-reviewed",
  "recordSha256": "f7fe36c1e8b8b00503db8f76bb0df2875ba9cf926c91414ec12cfa5d1c1bbb46",
  "signalSha256": "a68ae7b024c2545e5a7fccdbef606357193a5a747a6b02ed0f5982aaab5bef2e",
  "duration": 10,
  "scenario": "preexcitation",
  "ventricularMechanism": null,
  "atrialVisibility": [],
  "timingUncertaintySeconds": 0.03,
  "pDuration": 0.08,
  "atria": [
   {
    "start": 0.464,
    "duration": 0.086,
    "kind": "sinus",
    "qrs": 0.574,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 1.248,
    "duration": 0.086,
    "kind": "sinus",
    "qrs": 1.36,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 2.02,
    "duration": 0.084,
    "kind": "sinus",
    "qrs": 2.124,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 2.804,
    "duration": 0.084,
    "kind": "sinus",
    "qrs": 2.908,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 3.63,
    "duration": 0.08,
    "kind": "sinus",
    "qrs": 3.732,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 4.438,
    "duration": 0.088,
    "kind": "sinus",
    "qrs": 4.544,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 5.232,
    "duration": 0.084,
    "kind": "sinus",
    "qrs": 5.334,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 5.984,
    "duration": 0.084,
    "kind": "sinus",
    "qrs": 6.086,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 6.726,
    "duration": 0.086,
    "kind": "sinus",
    "qrs": 6.826,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 7.506,
    "duration": 0.076,
    "kind": "sinus",
    "qrs": 7.6,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 8.302,
    "duration": 0.076,
    "kind": "sinus",
    "qrs": 8.396,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 9.074,
    "duration": 0.082,
    "kind": "sinus",
    "qrs": 9.174,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   }
  ],
  "ventricles": [
   {
    "start": 0.574,
    "duration": 0.11,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 1.36,
    "duration": 0.11,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 2.124,
    "duration": 0.112,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 2.908,
    "duration": 0.114,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 3.732,
    "duration": 0.11,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 4.544,
    "duration": 0.112,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 5.334,
    "duration": 0.108,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 6.086,
    "duration": 0.108,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 6.826,
    "duration": 0.108,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 7.6,
    "duration": 0.106,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 8.396,
    "duration": 0.106,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 9.174,
    "duration": 0.108,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   }
  ],
  "atrialAssessment": "sinus",
  "uncertainRanges": [
   [
    9.8,
    10
   ]
  ],
  "note": "В этой записи видны малые синусовые P, короткий P–Q до пологого начала QRS и12 комплексов с дельта-волной. Старые производные границы начинались около быстрой части и пропускали раннее возбуждение; здесь QRS включает всю видимую начальную часть. ВV6 заметен дрейф, поэтому границы сопоставлены сI/aVL иV1–V4. Схема по Мурашко–Струтынскому (с.226–230) показывает ранний вклад дополнительного предсердно-желудочкового пути и последующее слияние с обычным возбуждением. Сторона, положение пути и внутрисердечные времена не установлены. Условная фаза перехода занимает35% размеченного QRS, это не измерение АВ-узла или Гиса. Приступ АВРТ и ретроградный круг не подставлены. Неполный обработанный конец после9,80с исключён; скрытый цикл не достроен.",
  "remaining": [],
  "evidence": {
   "eventSource": "Visually reviewed approximate supports of the actual patient trace; no inferred P clock",
   "anatomicalTimings": "Illustrative, not invasively measured",
   "reviewMethod": "Agent visual educational review of original all12 trace,12 full QRS supports including slow delta onset,12 P supports across all12 leads, continuous initial/terminal strips; not expert adjudication",
   "reviewAssets": [
    "ptb-02145-candidate-all12.png",
    "ptb-02145-candidate-continuous-1.png",
    "ptb-02145-candidate-continuous-5.png",
    "ptb-02145-p-review-1.png",
    "ptb-02145-p-review-2.png",
    "ptb-02145-p-review-3.png",
    "ptb-02145-qrs-review-1.png",
    "ptb-02145-qrs-review-2.png",
    "ptb-02145-qrs-review-3.png"
   ]
  }
 },
 "ptb-00138": {
  "recordId": "ptb-00138",
  "kind": "patient-interpreted",
  "status": "trace-reviewed",
  "recordSha256": "e1aa53c787fd3228ff528c3e8deec175f1a82dc1f3dc852b48417df9a0bc53d8",
  "signalSha256": "b6dd9699c85fed49c89a4cda76a26a45ddd466152a42213b0c75c52ee1f5d979",
  "duration": 10,
  "scenario": "normal",
  "ventricularMechanism": null,
  "atrialVisibility": [],
  "timingUncertaintySeconds": 0.03,
  "pDuration": 0.08,
  "atria": [
   {
    "start": 0.54,
    "duration": 0.096,
    "kind": "sinus",
    "qrs": 0.712,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 1.18,
    "duration": 0.102,
    "kind": "sinus",
    "qrs": 1.356,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 1.83,
    "duration": 0.102,
    "kind": "sinus",
    "qrs": 2.004,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 2.49,
    "duration": 0.104,
    "kind": "sinus",
    "qrs": 2.652,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 3.13,
    "duration": 0.104,
    "kind": "sinus",
    "qrs": 3.3,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 3.78,
    "duration": 0.104,
    "kind": "sinus",
    "qrs": 3.95,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 4.42,
    "duration": 0.11,
    "kind": "sinus",
    "qrs": 4.6,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 5.064,
    "duration": 0.11,
    "kind": "sinus",
    "qrs": 5.242,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 5.71,
    "duration": 0.106,
    "kind": "sinus",
    "qrs": 5.886,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 6.36,
    "duration": 0.106,
    "kind": "sinus",
    "qrs": 6.538,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 7.014,
    "duration": 0.11,
    "kind": "sinus",
    "qrs": 7.188,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 7.65,
    "duration": 0.104,
    "kind": "sinus",
    "qrs": 7.832,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 8.29,
    "duration": 0.104,
    "kind": "sinus",
    "qrs": 8.474,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 8.93,
    "duration": 0.106,
    "kind": "sinus",
    "qrs": 9.114,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 9.58,
    "duration": 0.11,
    "kind": "sinus",
    "qrs": null,
    "relation": "unresolved",
    "uncertaintySeconds": 0.03
   }
  ],
  "ventricles": [
   {
    "start": 0.062,
    "duration": 0.064,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 0.712,
    "duration": 0.062,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 1.356,
    "duration": 0.064,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 2.004,
    "duration": 0.062,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 2.652,
    "duration": 0.06,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 3.3,
    "duration": 0.064,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 3.95,
    "duration": 0.062,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 4.6,
    "duration": 0.064,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 5.242,
    "duration": 0.062,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 5.886,
    "duration": 0.062,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 6.538,
    "duration": 0.062,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 7.188,
    "duration": 0.062,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 7.832,
    "duration": 0.062,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 8.474,
    "duration": 0.064,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 9.114,
    "duration": 0.06,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   }
  ],
  "atrialAssessment": "sinus",
  "uncertainRanges": [
   [
    9.75,
    10
   ]
  ],
  "note": "Высокий вольтаж: глубокиеS в правых грудных и высокиеR вV5–V6, исходная аннотация гипертрофии левого желудочка. Изменённая амплитуда сама по себе не задаёт блокаду ножки; сохранены собственные узкие QRS и предшествующиеP. Добавлен начальный QRS0,062–0,126с, пропущенный старым поиском центров: предшествующийP вне записи не дорисован. ПоследнийP сохранён без выдуманной связи; следующий комплекс и поздняя деформацияV4 попадают в обработанный край после9,75с, обычный цикл здесь не достроен. По Мурашко вольтажные признаки сопоставляют с остальными критериями; размер камер и точная карта активации по этой схеме не измерены.",
  "remaining": [],
  "evidence": {
   "eventSource": "Visually reviewed approximate supports of the actual patient trace; no inferred P clock",
   "anatomicalTimings": "Illustrative, not invasively measured",
   "reviewMethod": "Agent visual educational review of original full12 trace, individual QRS supports in three representative leads, all12 raw P contexts and both all12 edges; approximate, not expert adjudication",
   "reviewAssets": [
    "ptb-00138-candidate-all12.png",
    "ptb-00138-qrs-candidates.png",
    "ptb-00138-edges-all12.png",
    "ptb-00138-p-all12-1.png",
    "ptb-00138-p-all12-2.png",
    "ptb-00138-p-all12-3.png",
    "ptb-00138-p-all12-4.png"
   ]
  }
 },
 "ptb-06685": {
  "recordId": "ptb-06685",
  "kind": "patient-interpreted",
  "status": "trace-reviewed",
  "recordSha256": "6e03d581319cbb531ab4a5e018fd14626f5f696066cff4493f7809b5ee7cc8e8",
  "signalSha256": "f78acc856c0dc523adf37eff521a631232751a3eea0e5a9c9ab2c1100b81fd8b",
  "duration": 10,
  "scenario": "normal",
  "ventricularMechanism": null,
  "atrialVisibility": [],
  "timingUncertaintySeconds": 0.03,
  "pDuration": 0.08,
  "atria": [
   {
    "start": 0.148,
    "duration": 0.13,
    "kind": "sinus",
    "qrs": 0.316,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 0.882,
    "duration": 0.146,
    "kind": "sinus",
    "qrs": 1.064,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 1.636,
    "duration": 0.136,
    "kind": "sinus",
    "qrs": 1.812,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 2.396,
    "duration": 0.138,
    "kind": "sinus",
    "qrs": 2.572,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 3.146,
    "duration": 0.14,
    "kind": "sinus",
    "qrs": 3.32,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 3.882,
    "duration": 0.142,
    "kind": "sinus",
    "qrs": 4.058,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 4.632,
    "duration": 0.14,
    "kind": "sinus",
    "qrs": 4.81,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 5.378,
    "duration": 0.138,
    "kind": "sinus",
    "qrs": 5.556,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 6.132,
    "duration": 0.134,
    "kind": "sinus",
    "qrs": 6.306,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 6.886,
    "duration": 0.138,
    "kind": "sinus",
    "qrs": 7.06,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 7.636,
    "duration": 0.136,
    "kind": "sinus",
    "qrs": 7.816,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 8.39,
    "duration": 0.138,
    "kind": "sinus",
    "qrs": 8.566,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 9.132,
    "duration": 0.136,
    "kind": "sinus",
    "qrs": 9.304,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   }
  ],
  "ventricles": [
   {
    "start": 0.316,
    "duration": 0.078,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 1.064,
    "duration": 0.074,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 1.812,
    "duration": 0.08,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 2.572,
    "duration": 0.078,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 3.32,
    "duration": 0.076,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 4.058,
    "duration": 0.076,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 4.81,
    "duration": 0.08,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 5.556,
    "duration": 0.078,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 6.306,
    "duration": 0.076,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 7.06,
    "duration": 0.084,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 7.816,
    "duration": 0.076,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 8.566,
    "duration": 0.078,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 9.304,
    "duration": 0.078,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   }
  ],
  "atrialAssessment": "sinus",
  "uncertainRanges": [
   [
    9.8,
    10
   ]
  ],
  "note": "Исходная аннотация — увеличение/перегрузка левого предсердия. МалыеP сопоставлены воII иV1: граница включает позднюю отрицательную частьV1, а не только положительную вершину. Сохранены13 собственныхP–QRS; более длинная предсердная волна меняет длительность предсердной фазы. Она не превращена автоматически в доказанную межпредсердную блокаду или выдуманную задержкуАВ-узла. Желудочковые комплексы имеют собственные приблизительные границы, без подставленной блокады ножки. По Мурашко формаP — электрокардиографический признак; анатомическое увеличение камеры требует сопоставления с другими данными. Обработанный конец исключён.",
  "remaining": [],
  "evidence": {
   "eventSource": "Visually reviewed approximate supports of the actual patient trace; no inferred P clock",
   "anatomicalTimings": "Illustrative, not invasively measured",
   "reviewMethod": "Agent visual educational review of original full12 trace, individual QRS supports in three representative leads, all12 raw P contexts and both all12 edges; approximate, not expert adjudication",
   "reviewAssets": [
    "ptb-06685-candidate-all12.png",
    "ptb-06685-qrs-candidates.png",
    "ptb-06685-edges-all12.png",
    "ptb-06685-p-all12-1.png",
    "ptb-06685-p-all12-2.png",
    "ptb-06685-p-all12-3.png",
    "ptb-06685-p-all12-4.png"
   ]
  }
 },
 "ptb-00052": {
  "recordId": "ptb-00052",
  "kind": "patient-interpreted",
  "status": "trace-reviewed",
  "recordSha256": "3dde2c3f58301eff1019cd5fd6fe4cefd9edeaf1e1c9156516d97bd3aa3f050a",
  "signalSha256": "de797471c3c36e32b6f8633e40a2f6eec05080500211f28dd9b37467bc6687f3",
  "duration": 10,
  "scenario": "irbbb",
  "ventricularMechanism": null,
  "atrialVisibility": [],
  "timingUncertaintySeconds": 0.03,
  "pDuration": 0.08,
  "atria": [
   {
    "start": 0.094,
    "duration": 0.072,
    "kind": "sinus",
    "qrs": 0.202,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 0.8,
    "duration": 0.078,
    "kind": "sinus",
    "qrs": 0.918,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 1.56,
    "duration": 0.082,
    "kind": "sinus",
    "qrs": 1.692,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 2.372,
    "duration": 0.072,
    "kind": "sinus",
    "qrs": 2.494,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 3.202,
    "duration": 0.084,
    "kind": "sinus",
    "qrs": 3.336,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 4.052,
    "duration": 0.064,
    "kind": "sinus",
    "qrs": 4.174,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 4.878,
    "duration": 0.072,
    "kind": "sinus",
    "qrs": 5,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 5.666,
    "duration": 0.078,
    "kind": "sinus",
    "qrs": 5.79,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 6.452,
    "duration": 0.072,
    "kind": "sinus",
    "qrs": 6.568,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 7.214,
    "duration": 0.076,
    "kind": "sinus",
    "qrs": 7.336,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 7.96,
    "duration": 0.076,
    "kind": "sinus",
    "qrs": 8.088,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 8.69,
    "duration": 0.074,
    "kind": "sinus",
    "qrs": 8.82,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 9.422,
    "duration": 0.074,
    "kind": "sinus",
    "qrs": 9.546,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   }
  ],
  "ventricles": [
   {
    "start": 0.202,
    "duration": 0.082,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 0.918,
    "duration": 0.074,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 1.692,
    "duration": 0.084,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 2.494,
    "duration": 0.082,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 3.336,
    "duration": 0.086,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 4.174,
    "duration": 0.086,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 5,
    "duration": 0.088,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 5.79,
    "duration": 0.078,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 6.568,
    "duration": 0.078,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 7.336,
    "duration": 0.086,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 8.088,
    "duration": 0.08,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 8.82,
    "duration": 0.078,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 9.546,
    "duration": 0.078,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   }
  ],
  "atrialAssessment": "sinus",
  "uncertainRanges": [
   [
    9.84,
    10
   ]
  ],
  "note": "В исходном отчёте — неполная блокада правой ножки. Небольшой поздний компонентV1 сопоставлен с левыми отведениями; QRS остаётся сравнительно узким. Приблизительные границы около0,08–0,09с не подогнаны под учебную длительность. МалыеP проверены в нескольких отведениях, сохранены13 собственных парP–QRS. По Мурашко–Струтынскому (с.209–210) при неполной блокаде правой ножки проведение по ней сохранено, но замедлено. Схема иллюстрирует этот механизм: правая ветвь продолжает проводить и её сеть включается позже левой, без переноса сценария полной блокады. Отношение фаз условное; степень замедления и точные внутрисердечные времена по этой разметке не измерены. Одна формаrSr′ не заменяет клинической проверки диагноза. Обработанный конец после9,84с исключён.",
  "remaining": [],
  "evidence": {
   "eventSource": "Visually reviewed approximate supports of the actual patient trace; no inferred P clock",
   "anatomicalTimings": "Illustrative, not invasively measured",
   "reviewMethod": "Agent visual educational review of original full12 trace,13 individual QRS supports in II/V1/V6,13 all12 raw P contexts and both all12 edges; approximate, not expert adjudication",
   "reviewAssets": [
    "ptb-00052-candidate-all12.png",
    "ptb-00052-qrs-candidates.png",
    "ptb-00052-edges-all12.png",
    "ptb-00052-p-all12-1.png",
    "ptb-00052-p-all12-2.png",
    "ptb-00052-p-all12-3.png",
    "ptb-00052-p-all12-4.png"
   ]
  }
 },
 "ptb-00763": {
  "recordId": "ptb-00763",
  "kind": "patient-interpreted",
  "status": "trace-reviewed",
  "recordSha256": "bee8b43f07510ce615137f112d60c69c79cabd6cdb2bf61a2c064f44b91862ab",
  "signalSha256": "71520d1052ef61b6291e6823054e9e0a8b5c3d3d6cac2a8a55c85f4e9beb262c",
  "duration": 10,
  "scenario": "pac",
  "ventricularMechanism": null,
  "atrialVisibility": [
   {
    "from": 2.76,
    "to": 3.036,
    "reason": "Atrial support unresolved amid T overlap or noise; no fitted P clock"
   },
   {
    "from": 7.82,
    "to": 8.092,
    "reason": "Atrial support unresolved amid T overlap or noise; no fitted P clock"
   }
  ],
  "timingUncertaintySeconds": 0.03,
  "pDuration": 0.08,
  "atria": [
   {
    "start": 0.524,
    "duration": 0.098,
    "kind": "sinus",
    "qrs": 0.688,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 1.4,
    "duration": 0.092,
    "kind": "sinus",
    "qrs": 1.558,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 2.284,
    "duration": 0.112,
    "kind": "sinus",
    "qrs": 2.476,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 3.902,
    "duration": 0.118,
    "kind": "sinus",
    "qrs": 4.076,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 4.784,
    "duration": 0.13,
    "kind": "sinus",
    "qrs": 4.956,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 5.654,
    "duration": 0.126,
    "kind": "sinus",
    "qrs": 5.832,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 6.486,
    "duration": 0.13,
    "kind": "sinus",
    "qrs": 6.672,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 7.342,
    "duration": 0.13,
    "kind": "sinus",
    "qrs": 7.522,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 8.98,
    "duration": 0.128,
    "kind": "sinus",
    "qrs": 9.158,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   }
  ],
  "ventricles": [
   {
    "start": 0.688,
    "duration": 0.062,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 1.558,
    "duration": 0.072,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 2.476,
    "duration": 0.06,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 3.036,
    "duration": 0.06,
    "kind": "supraventricular-ectopic",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 4.076,
    "duration": 0.06,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 4.956,
    "duration": 0.06,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 5.832,
    "duration": 0.064,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 6.672,
    "duration": 0.06,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 7.522,
    "duration": 0.06,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 8.092,
    "duration": 0.06,
    "kind": "supraventricular-ectopic",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 9.158,
    "duration": 0.062,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   }
  ],
  "atrialAssessment": "sinus-with-ectopy",
  "uncertainRanges": [
   [
    9.8,
    10
   ]
  ],
  "note": "Два ранних узких QRS около3,04 и8,09с прерывают синусовый фон. Исходное заключение — предсердные экстрасистолы. P′ накладывается на предыдущийT: его полные границы ненадёжно отделимы и отдельное время запуска не задано. Проверенные синусовыеP сохранены в9 обычных циклах, все11QRS имеют собственные времена; перед двумя ранними комплексами не подставлен СА-импульс, локализованный предсердный очаг или измеренныйPR. Преджелудочковые окна перекрытия отмечают ограничение видимости, а не всю длительностьP′. В границах раннего узкогоQRS показано условное обычное желудочковое проведение по Мурашко–Струтынскому (с.144–146); это интерпретация с учётом исходного отчёта, а не доказанная карта источника. Ретроградная петля и момент перезапуска СА-узла не восстановлены. Обработанный конец исключён.",
  "remaining": [],
  "evidence": {
   "eventSource": "Visually reviewed approximate supports of the actual patient trace; no inferred P clock",
   "anatomicalTimings": "Illustrative, not invasively measured",
   "reviewMethod": "Agent visual educational review of original full12 trace, all individual QRS supports across12 leads, raw all12 sinus P contexts, continuous rhythm and record edges; overlapped atrial waves explicitly unresolved, not expert adjudication",
   "reviewAssets": [
    "ptb-00763-candidate-all12.png",
    "ptb-00763-qrs-candidates.png",
    "ptb-00763-edges-all12.png",
    "ptb-00763-p-review-1.png",
    "ptb-00763-p-review-2.png",
    "ptb-00763-p-review-3.png",
    "ptb-00763-qrs-review-1.png",
    "ptb-00763-qrs-review-2.png",
    "ptb-00763-qrs-review-3.png"
   ]
  }
 },
 "ptb-02434": {
  "recordId": "ptb-02434",
  "kind": "patient-interpreted",
  "status": "trace-reviewed",
  "recordSha256": "c36f8179afc86bf080c85162cbae085c8edea030a3b10f658ef35144a7261854",
  "signalSha256": "4808129853f8aef5c0a3bbadac255e4c1b0ec25631f673ac5fa19e95f4b91718",
  "duration": 10,
  "scenario": "pvc",
  "ventricularMechanism": "ectopic-unlocalized",
  "atrialVisibility": [
   {
    "from": 5.79,
    "to": 6.45,
    "reason": "Atrial support unresolved amid T overlap or noise; no fitted P clock"
   },
   {
    "from": 8.584,
    "to": 9.25,
    "reason": "Atrial support unresolved amid T overlap or noise; no fitted P clock"
   }
  ],
  "timingUncertaintySeconds": 0.03,
  "pDuration": 0.08,
  "atria": [
   {
    "start": 0.398,
    "duration": 0.092,
    "kind": "sinus",
    "qrs": 0.55,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 1.28,
    "duration": 0.106,
    "kind": "sinus",
    "qrs": 1.434,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 2.174,
    "duration": 0.13,
    "kind": "sinus",
    "qrs": 2.35,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 3.118,
    "duration": 0.124,
    "kind": "sinus",
    "qrs": 3.292,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 4.09,
    "duration": 0.112,
    "kind": "sinus",
    "qrs": 4.242,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 5.018,
    "duration": 0.108,
    "kind": "sinus",
    "qrs": 5.178,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 6.892,
    "duration": 0.12,
    "kind": "sinus",
    "qrs": 7.056,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 7.786,
    "duration": 0.12,
    "kind": "sinus",
    "qrs": 7.958,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 9.626,
    "duration": 0.116,
    "kind": "sinus",
    "qrs": 9.784,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   }
  ],
  "ventricles": [
   {
    "start": 0.55,
    "duration": 0.078,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 1.434,
    "duration": 0.084,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 2.35,
    "duration": 0.078,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 3.292,
    "duration": 0.076,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 4.242,
    "duration": 0.086,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 5.178,
    "duration": 0.076,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 5.668,
    "duration": 0.122,
    "kind": "ventricular",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 7.056,
    "duration": 0.08,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 7.958,
    "duration": 0.076,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 8.452,
    "duration": 0.132,
    "kind": "ventricular",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 9.784,
    "duration": 0.076,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   }
  ],
  "atrialAssessment": "sinus-with-ectopy",
  "uncertainRanges": [
   [
    9.9,
    10
   ]
  ],
  "note": "Два ранних широких деформированных QRS около5,67 и8,45с сопоставлены с9 узкими комплексами и последующими длиннымиR–R. Размечены11 собственныхQRS и9 различимых синусовыхP перед узкими комплексами; помехи конечностных каналов проверены по грудным. Широким экстрасистолам не приписан предшествующий синусовыйP. В постэкстрасистолических участкахT и помехи мешают выделить отдельные предсердные волны: скрытыйP, ретроградныйP и синусовые часы не достроены. По Мурашко–Струтынскому (с.148–149) желудочковый механизм показан общей желудочковой подсветкой без локализации источника и без подставленной обычной цепиСА–АВ–Гис. Отдельная пауза не превращена в доказаннуюАВ-блокаду. Последний узкийQRS9,784–9,860с виден полностью; обработанный хвост после9,90с исключён.",
  "remaining": [],
  "evidence": {
   "eventSource": "Visually reviewed approximate supports of the actual patient trace; no inferred P clock",
   "anatomicalTimings": "Illustrative, not invasively measured",
   "reviewMethod": "Agent visual educational review of original full12 trace, all individual QRS supports across12 leads, raw all12 sinus P contexts, continuous rhythm and record edges; overlapped atrial waves explicitly unresolved, not expert adjudication",
   "reviewAssets": [
    "ptb-02434-candidate-all12.png",
    "ptb-02434-qrs-candidates.png",
    "ptb-02434-edges-all12.png",
    "ptb-02434-p-review-1.png",
    "ptb-02434-p-review-2.png",
    "ptb-02434-p-review-3.png",
    "ptb-02434-qrs-review-1.png",
    "ptb-02434-qrs-review-2.png",
    "ptb-02434-qrs-review-3.png"
   ]
  }
 },
 "ptb-00534": {
  "recordId": "ptb-00534",
  "kind": "patient-interpreted",
  "status": "trace-reviewed",
  "recordSha256": "f243be34ddb74131d03adac0da03ca705dd40381bd79307dd614701dc7b53836",
  "signalSha256": "c027b43664cdeef2da51a7cee40a614b3beed1c634fdbb64d7474e38c12adc1e",
  "duration": 10,
  "scenario": "normal",
  "ventricularMechanism": null,
  "atrialVisibility": [],
  "timingUncertaintySeconds": 0.03,
  "pDuration": 0.08,
  "atria": [
   {
    "start": 0.356,
    "duration": 0.124,
    "kind": "sinus",
    "qrs": 0.546,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 1.536,
    "duration": 0.126,
    "kind": "sinus",
    "qrs": 1.712,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 2.93,
    "duration": 0.134,
    "kind": "sinus",
    "qrs": 3.118,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 4.136,
    "duration": 0.142,
    "kind": "sinus",
    "qrs": 4.334,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 5.216,
    "duration": 0.126,
    "kind": "sinus",
    "qrs": 5.398,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 6.338,
    "duration": 0.14,
    "kind": "sinus",
    "qrs": 6.53,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 7.454,
    "duration": 0.124,
    "kind": "sinus",
    "qrs": 7.636,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 8.586,
    "duration": 0.132,
    "kind": "sinus",
    "qrs": 8.772,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   }
  ],
  "ventricles": [
   {
    "start": 0.546,
    "duration": 0.08,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 1.712,
    "duration": 0.082,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 3.118,
    "duration": 0.084,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 4.334,
    "duration": 0.08,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 5.398,
    "duration": 0.082,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 6.53,
    "duration": 0.082,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 7.636,
    "duration": 0.084,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 8.772,
    "duration": 0.082,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   }
  ],
  "atrialAssessment": "sinus",
  "uncertainRanges": [
   [
    9.88,
    10
   ]
  ],
  "note": "Высокие левые R, глубокие правогрудные S и изменения ST–T сопоставлены с исходными аннотациями LVH и ISC_. По Мурашко–Струтынскому (с.252–253) при гипертрофии возможны вторичные изменения реполяризации; одна депрессия ST не различает перегрузку и сопутствующую ишемию. Сохранены восемь собственных пар P–QRS и неравные интервалы между ними, без подставленного ровного синусового такта. Малые P проверены по нескольким отведениям, включая двухфазную часть V1. Амплитуда и ST–T не превращены в блокаду ножки или точную внутрисердечную задержку. Пути внутри сердца условные; разметка не измеряет массу левого желудочка. После9,88с обработанный край исключён.",
  "remaining": [],
  "evidence": {
   "eventSource": "Visually reviewed approximate supports of the actual patient trace; no inferred P clock",
   "anatomicalTimings": "Illustrative, not invasively measured",
   "reviewMethod": "Agent visual educational review of original synchronous full12 signal with verified WFDB checksums, each II/V1/V6 QRS support, each raw all12 P context and both all12 edges; approximate, not expert adjudication",
   "reviewAssets": [
    "ptb-00534-candidate-all12.png",
    "ptb-00534-qrs-candidates.png",
    "ptb-00534-edges-all12.png",
    "ptb-00534-p-all12-1.png",
    "ptb-00534-p-all12-2.png"
   ]
  }
 },
 "ptb-00627": {
  "recordId": "ptb-00627",
  "kind": "patient-interpreted",
  "status": "trace-reviewed",
  "recordSha256": "6a4a8640202f6a073bf427c567fa953fbd2589703dcac728d4dae6c53c4a40eb",
  "signalSha256": "c719d47e740c27560d71df71d31287bcd46bb7764e8914f9bdb2f44bc5c08e44",
  "duration": 10,
  "scenario": "normal",
  "ventricularMechanism": null,
  "atrialVisibility": [],
  "timingUncertaintySeconds": 0.03,
  "pDuration": 0.08,
  "atria": [
   {
    "start": 0.12,
    "duration": 0.118,
    "kind": "sinus",
    "qrs": 0.284,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 0.98,
    "duration": 0.124,
    "kind": "sinus",
    "qrs": 1.15,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 1.844,
    "duration": 0.126,
    "kind": "sinus",
    "qrs": 2.012,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 2.702,
    "duration": 0.134,
    "kind": "sinus",
    "qrs": 2.882,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 3.568,
    "duration": 0.126,
    "kind": "sinus",
    "qrs": 3.746,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 4.424,
    "duration": 0.142,
    "kind": "sinus",
    "qrs": 4.606,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 5.296,
    "duration": 0.126,
    "kind": "sinus",
    "qrs": 5.472,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 6.16,
    "duration": 0.134,
    "kind": "sinus",
    "qrs": 6.338,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 7.012,
    "duration": 0.134,
    "kind": "sinus",
    "qrs": 7.196,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 7.88,
    "duration": 0.126,
    "kind": "sinus",
    "qrs": 8.056,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 8.748,
    "duration": 0.13,
    "kind": "sinus",
    "qrs": 8.916,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 9.598,
    "duration": 0.13,
    "kind": "sinus",
    "qrs": 9.774,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   }
  ],
  "ventricles": [
   {
    "start": 0.284,
    "duration": 0.09,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 1.15,
    "duration": 0.092,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 2.012,
    "duration": 0.09,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 2.882,
    "duration": 0.092,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 3.746,
    "duration": 0.096,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 4.606,
    "duration": 0.092,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 5.472,
    "duration": 0.094,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 6.338,
    "duration": 0.09,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 7.196,
    "duration": 0.09,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 8.056,
    "duration": 0.088,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 8.916,
    "duration": 0.088,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 9.774,
    "duration": 0.09,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   }
  ],
  "atrialAssessment": "sinus",
  "uncertainRanges": [
   [
    9.88,
    10
   ]
  ],
  "note": "Нижние Q и изменения T сохранены; исходный отчёт описывает перенесённый нижний инфаркт. По Мурашко–Струтынскому (с.284–285) патологическая начальная часть QRS относится к изменению желудочковой деполяризации, но по этому фрагменту не восстановлены точная глубина, давность или карта рубца. Все двенадцать малых P проверены отдельно, с отрицательной частью V1, и связаны с собственными узкими QRS; нижний Q не превращён в блокаду проводящей системы. Схематические пути Гиса–Пуркинье показаны в наблюдаемых границах QRS, а не как измеренная карта жизнеспособности миокарда. Последний QRS9,774–9,864с полностью виден перед обработанным краем после9,88с; выдуманного продолжения записи нет.",
  "remaining": [],
  "evidence": {
   "eventSource": "Visually reviewed approximate supports of the actual patient trace; no inferred P clock",
   "anatomicalTimings": "Illustrative, not invasively measured",
   "reviewMethod": "Agent visual educational review of original synchronous full12 signal with verified WFDB checksums, each II/V1/V6 QRS support, each raw all12 P context and both all12 edges; approximate, not expert adjudication",
   "reviewAssets": [
    "ptb-00627-candidate-all12.png",
    "ptb-00627-qrs-candidates.png",
    "ptb-00627-edges-all12.png",
    "ptb-00627-p-all12-1.png",
    "ptb-00627-p-all12-2.png",
    "ptb-00627-p-all12-3.png"
   ]
  }
 },
 "ptb-00765": {
  "recordId": "ptb-00765",
  "kind": "patient-interpreted",
  "status": "trace-reviewed",
  "recordSha256": "d750c2833eeae87d50ee0fb5e472afbb7d01d3b9663ad981a28bd785f6488fa3",
  "signalSha256": "edeeedbca4334b21bf6312b118d271f18693bbc6f334bd7f2b4efe1181569d3b",
  "duration": 10,
  "scenario": "normal",
  "ventricularMechanism": null,
  "atrialVisibility": [],
  "timingUncertaintySeconds": 0.03,
  "pDuration": 0.08,
  "atria": [
   {
    "start": 0.55,
    "duration": 0.092,
    "kind": "sinus",
    "qrs": 0.692,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 1.706,
    "duration": 0.096,
    "kind": "sinus",
    "qrs": 1.836,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 2.904,
    "duration": 0.104,
    "kind": "sinus",
    "qrs": 3.036,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 4.066,
    "duration": 0.088,
    "kind": "sinus",
    "qrs": 4.2,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 5.248,
    "duration": 0.114,
    "kind": "sinus",
    "qrs": 5.39,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 6.502,
    "duration": 0.088,
    "kind": "sinus",
    "qrs": 6.638,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 7.706,
    "duration": 0.096,
    "kind": "sinus",
    "qrs": 7.85,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 8.92,
    "duration": 0.104,
    "kind": "sinus",
    "qrs": 9.056,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   }
  ],
  "ventricles": [
   {
    "start": 0.692,
    "duration": 0.072,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 1.836,
    "duration": 0.076,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 3.036,
    "duration": 0.07,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 4.2,
    "duration": 0.072,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 5.39,
    "duration": 0.07,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 6.638,
    "duration": 0.076,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 7.85,
    "duration": 0.072,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 9.056,
    "duration": 0.078,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   }
  ],
  "atrialAssessment": "sinus",
  "uncertainRanges": [
   [
    9.88,
    10
   ]
  ],
  "note": "Передние отрицательные T при сохранённых R и редком синусовом ритме отделены от желудочковых комплексов. По Мурашко–Струтынскому (с.282–284) изменения T отражают реполяризацию и неспецифичны; одна инверсия не определяет гистологический слой, давность инфаркта или точный участок блокады. Сохранены восемь индивидуальных P–QRS и их собственные меняющиеся интервалы. Малые P проверены по нескольким отведениям, включая позднюю отрицательную часть V1; мелкий шум не принят за дополнительный источник. Дрейф V5 не используется как точная граница ST. Анимация иллюстрирует обычное предсердно-желудочковое проведение в собственных приблизительных границах, не выдумывает проводящий путь через очаг ишемии. После9,88с обработанный край исключён.",
  "remaining": [],
  "evidence": {
   "eventSource": "Visually reviewed approximate supports of the actual patient trace; no inferred P clock",
   "anatomicalTimings": "Illustrative, not invasively measured",
   "reviewMethod": "Agent visual educational review of original synchronous full12 signal with verified WFDB checksums, each II/V1/V6 QRS support, each raw all12 P context and both all12 edges; approximate, not expert adjudication",
   "reviewAssets": [
    "ptb-00765-candidate-all12.png",
    "ptb-00765-qrs-candidates.png",
    "ptb-00765-edges-all12.png",
    "ptb-00765-p-all12-1.png",
    "ptb-00765-p-all12-2.png"
   ]
  }
 },
 "ptb-00492": {
  "recordId": "ptb-00492",
  "kind": "patient-interpreted",
  "status": "trace-reviewed",
  "recordSha256": "ba0081541721b6e2e9095469982a6e3ca9d835a56b4e0a0de2c2c95bc17e94fa",
  "signalSha256": "d40ab35d39c19d62878c3d9c6c382c7b0b7abdd23043d1834fe1ced4d4e7fecd",
  "duration": 10,
  "scenario": "normal",
  "ventricularMechanism": null,
  "atrialVisibility": [],
  "timingUncertaintySeconds": 0.03,
  "pDuration": 0.08,
  "atria": [
   {
    "start": 0.68,
    "duration": 0.162,
    "kind": "sinus",
    "qrs": 0.9,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 1.494,
    "duration": 0.138,
    "kind": "sinus",
    "qrs": 1.716,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 2.33,
    "duration": 0.134,
    "kind": "sinus",
    "qrs": 2.54,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 3.122,
    "duration": 0.144,
    "kind": "sinus",
    "qrs": 3.352,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 3.94,
    "duration": 0.134,
    "kind": "sinus",
    "qrs": 4.156,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 4.722,
    "duration": 0.128,
    "kind": "sinus",
    "qrs": 4.938,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 5.512,
    "duration": 0.14,
    "kind": "sinus",
    "qrs": 5.732,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 6.298,
    "duration": 0.14,
    "kind": "sinus",
    "qrs": 6.522,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 7.092,
    "duration": 0.13,
    "kind": "sinus",
    "qrs": 7.308,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 7.874,
    "duration": 0.146,
    "kind": "sinus",
    "qrs": 8.084,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 8.616,
    "duration": 0.14,
    "kind": "sinus",
    "qrs": 8.84,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 9.374,
    "duration": 0.14,
    "kind": "sinus",
    "qrs": 9.598,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   }
  ],
  "ventricles": [
   {
    "start": 0.094,
    "duration": 0.09,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 0.9,
    "duration": 0.084,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 1.716,
    "duration": 0.076,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 2.54,
    "duration": 0.08,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 3.352,
    "duration": 0.082,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 4.156,
    "duration": 0.078,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 4.938,
    "duration": 0.08,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 5.732,
    "duration": 0.078,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 6.522,
    "duration": 0.084,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 7.308,
    "duration": 0.082,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 8.084,
    "duration": 0.082,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 8.84,
    "duration": 0.078,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 9.598,
    "duration": 0.076,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   }
  ],
  "atrialAssessment": "sinus",
  "uncertainRanges": [
   [
    0,
    0.08
   ],
   [
    9.88,
    10
   ]
  ],
  "note": "QS вV2 и очень малыйR вV3 сопоставлены с исходным заключением о предполагаемом перенесённом переднеперегородочном инфаркте. По Мурашко–Струтынскому (с.284–285) изменение начальной частиQRS относится к желудочковой деполяризации; это не доказательство блокады ножки и не точная карта рубца. Сохранены13 собственныхQRS. После начального комплекса12 малыхP проверены по нескольким отведениям, особенноI/aVL иV1; начало и конец этих слабых волн приблизительные, отдельные ровные ступени не приняты за новый источник. Предшествующий первомуQRS P не восстановлен из-за левого края. Отчёт о синусовом ритме учитывается вместе с наблюдаемой последовательностью, а не заменяет её. Пути внутри сердца показаны условно в собственных границах; давность и глубина поражения не измерены. Начальный неопределённый участок и конец после9,88с исключены.",
  "remaining": [],
  "evidence": {
   "eventSource": "Visually reviewed approximate supports of the actual patient trace; no inferred P clock",
   "anatomicalTimings": "Illustrative, not invasively measured",
   "reviewMethod": "Agent visual educational review of original synchronous full12 signal with verified WFDB checksums, individual II/V1/V6 QRS supports, each raw all12 P context and both all12 edges; approximate, not expert adjudication",
   "reviewAssets": [
    "ptb-00492-candidate-all12.png",
    "ptb-00492-qrs-candidates.png",
    "ptb-00492-edges-all12.png",
    "ptb-00492-p-all12-1.png",
    "ptb-00492-p-all12-2.png",
    "ptb-00492-p-all12-3.png",
    "ptb-00492-p-all12-4.png"
   ]
  }
 },
 "ptb-00941": {
  "recordId": "ptb-00941",
  "kind": "patient-interpreted",
  "status": "trace-reviewed",
  "recordSha256": "bca34730bcc3008fe959c13946f4469646bbcd58be5bb4236d914254265c48ab",
  "signalSha256": "2aa9e7aedfa692406e5182d6a45a2c92eee3cac8b9f61578a3ec4fbf4b7efe9f",
  "duration": 10,
  "scenario": "normal",
  "ventricularMechanism": null,
  "atrialVisibility": [],
  "timingUncertaintySeconds": 0.03,
  "pDuration": 0.08,
  "atria": [
   {
    "start": 0.626,
    "duration": 0.12,
    "kind": "sinus",
    "qrs": 0.8,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 1.356,
    "duration": 0.122,
    "kind": "sinus",
    "qrs": 1.538,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 2.084,
    "duration": 0.128,
    "kind": "sinus",
    "qrs": 2.262,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 2.824,
    "duration": 0.116,
    "kind": "sinus",
    "qrs": 2.996,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 3.552,
    "duration": 0.11,
    "kind": "sinus",
    "qrs": 3.72,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 4.266,
    "duration": 0.116,
    "kind": "sinus",
    "qrs": 4.438,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 4.988,
    "duration": 0.128,
    "kind": "sinus",
    "qrs": 5.17,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 5.726,
    "duration": 0.118,
    "kind": "sinus",
    "qrs": 5.906,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 6.464,
    "duration": 0.118,
    "kind": "sinus",
    "qrs": 6.64,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 7.2,
    "duration": 0.128,
    "kind": "sinus",
    "qrs": 7.378,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 7.95,
    "duration": 0.124,
    "kind": "sinus",
    "qrs": 8.126,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 8.686,
    "duration": 0.13,
    "kind": "sinus",
    "qrs": 8.87,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 9.434,
    "duration": 0.12,
    "kind": "sinus",
    "qrs": 9.6,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   }
  ],
  "ventricles": [
   {
    "start": 0.058,
    "duration": 0.084,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 0.8,
    "duration": 0.078,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 1.538,
    "duration": 0.078,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 2.262,
    "duration": 0.082,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 2.996,
    "duration": 0.078,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 3.72,
    "duration": 0.076,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 4.438,
    "duration": 0.088,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 5.17,
    "duration": 0.086,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 5.906,
    "duration": 0.078,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 6.64,
    "duration": 0.078,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 7.378,
    "duration": 0.084,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 8.126,
    "duration": 0.076,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 8.87,
    "duration": 0.076,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 9.6,
    "duration": 0.082,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   }
  ],
  "atrialAssessment": "sinus",
  "uncertainRanges": [
   [
    0,
    0.04
   ],
   [
    9.9,
    10
   ]
  ],
  "note": "Переднебоковая депрессияST и инверсияT сохранены как изменения реполяризации исходной записи. По Мурашко–Струтынскому (с.278–284) их оценивают отдельно от начальной частиQRS; точная артерия, гистологический слой и место блокады проводящей системы этой схемой не установлены. Добавлен полностью видимый начальныйQRS0,058–0,142с, пропущенный прежним поиском центров. ПредшествующийP вне записи не дорисован. Остальные13 малыхP проверены индивидуально по нескольким отведениям, включая двухфазныйV1, с учётом высокочастотных помех в конечностных отведениях. Сохранены14 собственных узкихQRS, без выдуманной блокады ножки, ровного предсердного такта или нового желудочкового источника. Схематические внутрисердечные фазы не являются измеренными. Обработанный конец после9,90с исключён.",
  "remaining": [],
  "evidence": {
   "eventSource": "Visually reviewed approximate supports of the actual patient trace; no inferred P clock",
   "anatomicalTimings": "Illustrative, not invasively measured",
   "reviewMethod": "Agent visual educational review of original synchronous full12 signal with verified WFDB checksums, individual II/V1/V6 QRS supports, each raw all12 P context and both all12 edges; approximate, not expert adjudication",
   "reviewAssets": [
    "ptb-00941-candidate-all12.png",
    "ptb-00941-qrs-candidates.png",
    "ptb-00941-edges-all12.png",
    "ptb-00941-p-all12-1.png",
    "ptb-00941-p-all12-2.png",
    "ptb-00941-p-all12-3.png",
    "ptb-00941-p-all12-4.png"
   ]
  }
 },
 "ptb-00912": {
  "recordId": "ptb-00912",
  "kind": "patient-interpreted",
  "status": "trace-reviewed",
  "recordSha256": "4650643729e3c9e60d0fabd1a8aad7849da6f154b4a2eab17599660437c46260",
  "signalSha256": "1b99eaa2b3f4a6c47a9e69723f1091338ed084d5b0281b83cec7285e73948802",
  "duration": 10,
  "scenario": "normal",
  "ventricularMechanism": null,
  "atrialVisibility": [],
  "timingUncertaintySeconds": 0.03,
  "pDuration": 0.08,
  "atria": [
   {
    "start": 0.104,
    "duration": 0.106,
    "kind": "sinus",
    "qrs": 0.27,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 1.006,
    "duration": 0.116,
    "kind": "sinus",
    "qrs": 1.178,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 1.926,
    "duration": 0.114,
    "kind": "sinus",
    "qrs": 2.092,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 2.834,
    "duration": 0.114,
    "kind": "sinus",
    "qrs": 3.004,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 3.752,
    "duration": 0.114,
    "kind": "sinus",
    "qrs": 3.924,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 4.662,
    "duration": 0.12,
    "kind": "sinus",
    "qrs": 4.844,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 5.572,
    "duration": 0.116,
    "kind": "sinus",
    "qrs": 5.748,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 6.486,
    "duration": 0.118,
    "kind": "sinus",
    "qrs": 6.658,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 7.404,
    "duration": 0.116,
    "kind": "sinus",
    "qrs": 7.566,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 8.306,
    "duration": 0.114,
    "kind": "sinus",
    "qrs": 8.478,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 9.216,
    "duration": 0.114,
    "kind": "sinus",
    "qrs": 9.38,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   }
  ],
  "ventricles": [
   {
    "start": 0.27,
    "duration": 0.068,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 1.178,
    "duration": 0.07,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 2.092,
    "duration": 0.07,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 3.004,
    "duration": 0.072,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 3.924,
    "duration": 0.068,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 4.844,
    "duration": 0.07,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 5.748,
    "duration": 0.072,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 6.658,
    "duration": 0.08,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 7.566,
    "duration": 0.07,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 8.478,
    "duration": 0.072,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 9.38,
    "duration": 0.074,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   }
  ],
  "atrialAssessment": "sinus",
  "uncertainRanges": [
   [
    9.88,
    10
   ]
  ],
  "note": "Передние измененияST–T сопоставлены с исходным отчётом; кодINJAS не превращён в доказанный острый инфаркт или гистологическую глубину. По Мурашко–Струтынскому (с.278–284) изменениеST и полярностиT относится к реполяризации; оно само по себе не задаёт блокаду ножки. Сохранены11 индивидуальныхP–QRS. МалыеP проверены в нескольких отведениях, включая отрицательную частьV1; точная мелкая форма ограничена помехами. В комплексе около4,868с прежняя граница4,832с включала предшествующую неровность: начало поставлено приблизительно4,844с по согласованному многоканальному отклонению. Желудочковые пути показаны учебно внутри собственных узкихQRS, без подставленного очага или свободного такта. После9,88с обработанный край исключён.",
  "remaining": [],
  "evidence": {
   "eventSource": "Visually reviewed approximate supports of the actual patient trace; no inferred P clock",
   "anatomicalTimings": "Illustrative, not invasively measured",
   "reviewMethod": "Agent visual educational review of original synchronous full12 signal with verified WFDB checksums, individual II/V1/V6 QRS supports, each raw all12 P context and both all12 edges; approximate, not expert adjudication",
   "reviewAssets": [
    "ptb-00912-candidate-all12.png",
    "ptb-00912-qrs-candidates.png",
    "ptb-00912-edges-all12.png",
    "ptb-00912-p-all12-1.png",
    "ptb-00912-p-all12-2.png",
    "ptb-00912-p-all12-3.png"
   ]
  }
 },
 "ptb-00222": {
  "recordId": "ptb-00222",
  "kind": "patient-interpreted",
  "status": "trace-reviewed",
  "recordSha256": "8df9a048fb27b2c4d2663040f4fe499cd7f365dcfd8de1a7b9857d773998a451",
  "signalSha256": "cd143494bf133261154b993f4a6dcff7b933efb77d1c4bb2bb641944d4aeb421",
  "duration": 10,
  "scenario": "irbbb",
  "ventricularMechanism": null,
  "atrialVisibility": [],
  "timingUncertaintySeconds": 0.03,
  "pDuration": 0.08,
  "atria": [
   {
    "start": 0.328,
    "duration": 0.102,
    "kind": "sinus",
    "qrs": 0.454,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 0.842,
    "duration": 0.106,
    "kind": "sinus",
    "qrs": 0.97,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 1.356,
    "duration": 0.102,
    "kind": "sinus",
    "qrs": 1.476,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 1.864,
    "duration": 0.1,
    "kind": "sinus",
    "qrs": 1.988,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 2.368,
    "duration": 0.102,
    "kind": "sinus",
    "qrs": 2.496,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 2.876,
    "duration": 0.108,
    "kind": "sinus",
    "qrs": 3,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 3.372,
    "duration": 0.108,
    "kind": "sinus",
    "qrs": 3.496,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 3.868,
    "duration": 0.106,
    "kind": "sinus",
    "qrs": 3.99,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 4.368,
    "duration": 0.11,
    "kind": "sinus",
    "qrs": 4.494,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 4.868,
    "duration": 0.112,
    "kind": "sinus",
    "qrs": 4.994,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 5.37,
    "duration": 0.114,
    "kind": "sinus",
    "qrs": 5.496,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 5.882,
    "duration": 0.106,
    "kind": "sinus",
    "qrs": 6.008,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 6.402,
    "duration": 0.108,
    "kind": "sinus",
    "qrs": 6.524,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 6.918,
    "duration": 0.108,
    "kind": "sinus",
    "qrs": 7.038,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 7.444,
    "duration": 0.104,
    "kind": "sinus",
    "qrs": 7.562,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 7.966,
    "duration": 0.11,
    "kind": "sinus",
    "qrs": 8.086,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 8.5,
    "duration": 0.104,
    "kind": "sinus",
    "qrs": 8.618,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 9.026,
    "duration": 0.108,
    "kind": "sinus",
    "qrs": 9.144,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 9.55,
    "duration": 0.112,
    "kind": "sinus",
    "qrs": 9.672,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   }
  ],
  "ventricles": [
   {
    "start": 0.454,
    "duration": 0.102,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 0.97,
    "duration": 0.108,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 1.476,
    "duration": 0.11,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 1.988,
    "duration": 0.104,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 2.496,
    "duration": 0.108,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 3,
    "duration": 0.108,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 3.496,
    "duration": 0.104,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 3.99,
    "duration": 0.108,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 4.494,
    "duration": 0.106,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 4.994,
    "duration": 0.11,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 5.496,
    "duration": 0.104,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 6.008,
    "duration": 0.108,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 6.524,
    "duration": 0.11,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 7.038,
    "duration": 0.11,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 7.562,
    "duration": 0.11,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 8.086,
    "duration": 0.108,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 8.618,
    "duration": 0.112,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 9.144,
    "duration": 0.11,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 9.672,
    "duration": 0.11,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   }
  ],
  "atrialAssessment": "sinus",
  "uncertainRanges": [
   [
    0,
    0.03
   ],
   [
    9.88,
    10
   ]
  ],
  "note": "В исходной аннотации — правожелудочковые признаки, неполная блокада правой ножки и правопредсердные признаки. Поздний положительный компонентV1 сопоставлен с глубокимиS вV5–V6 и правым направлением оси. ДрейфV6 сохранён, но не использован для точных вольтажных оценок. По Мурашко–Струтынскому (с.208–209,259–263) формыrSr′ могут перекрываться: одна форма не разделяет гипертрофию и замедление проведения, а анатомия камеры этой схемой не измерена. Сохранены19 собственныхP–QRS с приблизительной ширинойQRS около0,10–0,11с. Схема иллюстрирует сопутствующее замедление правой ножки: проведение по ней продолжается, правая сеть включается позже левой. Полная блокада, обход через перегородку или точная степень замедления не подставлены. Межузловые фазы условные, не измеренные внутрисердечно. Начальный обработанный край до0,03с и конец после9,88с исключены.",
  "remaining": [],
  "evidence": {
   "eventSource": "Visually reviewed approximate supports of the actual patient trace; no inferred P clock",
   "anatomicalTimings": "Illustrative, not invasively measured",
   "reviewMethod": "Agent visual educational review of original synchronous full12 trace with verified WFDB checksums, all19 individual raw all12 P contexts and all19 individual raw all12 QRS contexts plus both all12 edges; approximate, not expert adjudication",
   "reviewAssets": [
    "ptb-00222-candidate-all12.png",
    "ptb-00222-edges-all12.png",
    "ptb-00222-p-all12-1.png",
    "ptb-00222-p-all12-2.png",
    "ptb-00222-p-all12-3.png",
    "ptb-00222-p-all12-4.png",
    "ptb-00222-p-all12-5.png",
    "ptb-00222-qrs-all12-1.png",
    "ptb-00222-qrs-all12-2.png",
    "ptb-00222-qrs-all12-3.png",
    "ptb-00222-qrs-all12-4.png",
    "ptb-00222-qrs-all12-5.png"
   ]
  }
 },
 "ptb-00943": {
  "recordId": "ptb-00943",
  "kind": "patient-interpreted",
  "status": "trace-reviewed",
  "recordSha256": "26d71ff78ebe0f0a10fcc1b75cad73ca4a2bf2b04407c3269562f9c4cb8f0388",
  "signalSha256": "498a7a04cb76202bcf4cccf783eece0cd23c9e8e7217209cd77f762146f7a6b6",
  "duration": 10,
  "scenario": "normal",
  "ventricularMechanism": null,
  "atrialVisibility": [],
  "timingUncertaintySeconds": 0.03,
  "pDuration": 0.08,
  "atria": [
   {
    "start": 0.366,
    "duration": 0.14,
    "kind": "sinus",
    "qrs": 0.532,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 0.864,
    "duration": 0.142,
    "kind": "sinus",
    "qrs": 1.034,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 1.36,
    "duration": 0.134,
    "kind": "sinus",
    "qrs": 1.528,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 1.85,
    "duration": 0.14,
    "kind": "sinus",
    "qrs": 2.022,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 2.348,
    "duration": 0.134,
    "kind": "sinus",
    "qrs": 2.51,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 2.844,
    "duration": 0.146,
    "kind": "sinus",
    "qrs": 3.012,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 3.338,
    "duration": 0.136,
    "kind": "sinus",
    "qrs": 3.51,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 3.836,
    "duration": 0.14,
    "kind": "sinus",
    "qrs": 4.01,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 4.334,
    "duration": 0.14,
    "kind": "sinus",
    "qrs": 4.508,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 4.836,
    "duration": 0.134,
    "kind": "sinus",
    "qrs": 5.01,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 5.33,
    "duration": 0.136,
    "kind": "sinus",
    "qrs": 5.5,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 5.824,
    "duration": 0.136,
    "kind": "sinus",
    "qrs": 5.994,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 6.312,
    "duration": 0.14,
    "kind": "sinus",
    "qrs": 6.484,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 6.802,
    "duration": 0.14,
    "kind": "sinus",
    "qrs": 6.972,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 7.294,
    "duration": 0.14,
    "kind": "sinus",
    "qrs": 7.466,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 7.79,
    "duration": 0.14,
    "kind": "sinus",
    "qrs": 7.958,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 8.278,
    "duration": 0.142,
    "kind": "sinus",
    "qrs": 8.448,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 8.768,
    "duration": 0.14,
    "kind": "sinus",
    "qrs": 8.936,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 9.26,
    "duration": 0.138,
    "kind": "sinus",
    "qrs": 9.422,
    "relation": "conducted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 9.752,
    "duration": 0.128,
    "kind": "sinus",
    "qrs": null,
    "relation": "unresolved",
    "uncertaintySeconds": 0.03
   }
  ],
  "ventricles": [
   {
    "start": 0.038,
    "duration": 0.086,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 0.532,
    "duration": 0.092,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 1.034,
    "duration": 0.092,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 1.528,
    "duration": 0.09,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 2.022,
    "duration": 0.09,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 2.51,
    "duration": 0.094,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 3.012,
    "duration": 0.096,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 3.51,
    "duration": 0.094,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 4.01,
    "duration": 0.094,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 4.508,
    "duration": 0.092,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 5.01,
    "duration": 0.094,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 5.5,
    "duration": 0.094,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 5.994,
    "duration": 0.092,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 6.484,
    "duration": 0.092,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 6.972,
    "duration": 0.094,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 7.466,
    "duration": 0.09,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 7.958,
    "duration": 0.092,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 8.448,
    "duration": 0.098,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 8.936,
    "duration": 0.096,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   },
   {
    "start": 9.422,
    "duration": 0.094,
    "kind": "interpreted",
    "uncertaintySeconds": 0.03
   }
  ],
  "atrialAssessment": "sinus",
  "uncertainRanges": [
   [
    0,
    0.02
   ],
   [
    9.89,
    10
   ]
  ],
  "note": "В исходной аннотации — сочетание LAO/LAE и RAO/RAE; высокие P нижних отведений сопоставлены с полной шириной P и конечной отрицательной частью в V1. По Мурашко–Струтынскому предсердные электрические признаки оценивают совместно, но они не измеряют анатомический размер камеры. Широкий P сам по себе не доказывает межпредсердную или АВ-блокаду. Сохранены 20 собственных QRS и 20 видимых P, из них 19 связаны с наблюдаемыми последующими QRS. P перед первым QRS находится вне окна и не подставлен. Последний P 9,752–9,880с не связан с придуманным QRS за обработанным краем; это неопределённая связь, не доказанное выпадение. Низкий конечностный вольтаж, плохая прогрессия R и исходная ASMI не скрыты; возраст инфаркта и карта рубца из схемы не выводятся. Межузловые фазы условные, не измеренные внутрисердечно. Начальный край до 0,02с и обработанный конец после 9,89с исключены.",
  "remaining": [],
  "evidence": {
   "eventSource": "Visually reviewed approximate supports of the actual patient trace; no inferred P clock",
   "anatomicalTimings": "Illustrative, not invasively measured",
   "reviewMethod": "Agent visual educational review of original synchronous full12 trace with verified WFDB checksums, all20 individual raw all12 QRS contexts and all20 P contexts including the last edge wave; approximate, not expert adjudication",
   "reviewAssets": [
    "ptb-00943-candidate-all12.png",
    "ptb-00943-edges-all12.png",
    "ptb-00943-p-all12-1.png",
    "ptb-00943-p-all12-2.png",
    "ptb-00943-p-all12-3.png",
    "ptb-00943-p-all12-4.png",
    "ptb-00943-p-all12-5.png",
    "ptb-00943-qrs-all12-1.png",
    "ptb-00943-qrs-all12-2.png",
    "ptb-00943-qrs-all12-3.png",
    "ptb-00943-qrs-all12-4.png",
    "ptb-00943-qrs-all12-5.png"
   ]
  }
 }
};
