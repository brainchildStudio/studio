# Tone rules

Static checks for Korean UI copy. Regex plus small word lists, tuned to avoid false alarms. Source of truth: `rules.js` (this file mirrors it).

Severity: **warn** = likely wrong, **hint** = worth a look. Copy types: button = button / label, info = sentence, error = error message.

Basis: korean-prose, korean-spell-check, korean-humanizer skills and the design harness `korean-style.md` (button-noun, haeyo rules).

## Translationese / 번역투

### `tr-about` Translationese: "about" / 번역투: ~에 대해

- Severity: hint
- Applies to: button, info, error
- EN: "에 대해" copies the English "about". A particle or a verb reads shorter.
- KO: 영어 about 직역. 조사나 동사로 풀면 짧아짐
- Bad: `계정에 대해 알려 주세요`
- Good: `계정을 알려 주세요`
- Reason (EN): Copies English "about". Try a particle (을/를) or a verb.
- Reason (KO): 영어 about 직역. 조사(을/를)나 동사로 풀기

### `tr-through` Translationese: "through" / 번역투: ~을 통해

- Severity: warn
- Applies to: button, info, error
- EN: "을 통해" copies "through". A plain (으)로 is shorter.
- KO: 영어 through 직역. (으)로 한 글자로 충분
- Bad: `이메일을 통해 안내`
- Good: `이메일로 안내`
- Reason (EN): Copies "through". (으)로 says the same in one syllable.
- Reason (KO): 영어 through 직역. (으)로 한 글자로 충분

### `tr-possible` Translationese: "it is possible to" / 번역투: ~하는 것이 가능

- Severity: warn
- Applies to: button, info, error
- EN: "하는 것이 가능합니다" copies "it is possible to". Use "할 수 있어요" forms.
- KO: "it is possible to" 직역. ~할 수 있다로 풀기
- Bad: `업로드하는 것이 가능합니다`
- Good: `업로드할 수 있습니다`
- Reason (EN): Copies "it is possible to". "~할 수 있" is the native form.
- Reason (KO): "it is possible to" 직역. ~할 수 있다가 자연스러움

### `tr-passive` Double passive / 이중 피동: 되어지다·보여지다

- Severity: warn
- Applies to: button, info, error
- EN: "되어지다", "보여지다", "쓰여지다" stack two passives.
- KO: 피동을 두 번 겹친 말. 한 번이면 충분
- Bad: `설정이 저장되어집니다`
- Good: `설정이 저장됩니다`
- Reason (EN): Two passives stacked. One is enough.
- Reason (KO): 피동 두 번 겹침. 하나만 쓰기

### `tr-formal` Stiff links: "에 있어서", "로 인해", "에 의해" / 딱딱한 연결: ~에 있어서·~로 인해·~에 의해

- Severity: hint
- Applies to: button, info, error
- EN: Document-style connectors. Spoken Korean uses 때문에, a subject, or nothing.
- KO: 문서투 연결어. 때문에나 주어로 풀기
- Bad: `점검으로 인해 이용이 어려움`
- Good: `점검 때문에 이용이 어려움`
- Reason (EN): Document-style connector. Try 때문에 or restructure.
- Reason (KO): 문서투 연결어. 때문에로 바꾸거나 문장 구조 바꾸기

### `stiff-words` Stiff words: 귀하, 당신, 바랍니다, 필요로 / 굳은 말: 귀하·당신·~바랍니다·필요로

- Severity: hint
- Applies to: button, info, error
- EN: Letter-style address and requests. Use plain 내/제 and "해 주세요".
- KO: 공문서식 호칭과 요청. 내·제, 해 주세요로
- Bad: `확인하시기 바랍니다`
- Good: `확인해 주세요`
- Reason (EN): Letter-style wording. Plain address and "해 주세요" read warmer.
- Reason (KO): 공문서식 말씨. 평이한 호칭과 "해 주세요"가 부드러움

## Form and endings / 형태와 어미

### `button-noun` Button text in noun form / 버튼·라벨은 명사형

- Severity: warn
- Applies to: button
- EN: Buttons, tabs and labels end as nouns: 저장, 링크 복사. Not 해요 / 합니다 / 하세요.
- KO: 버튼·탭·라벨은 명사로 끝내기. 해요·합니다·하세요 형태 지양
- Bad: `저장하세요`
- Good: `저장`
- Reason (EN): A button names the action as a noun. Sentence endings read like a chat line.
- Reason (KO): 버튼은 동작을 명사로 짧게. 문장 어미는 대화처럼 읽힘

### `button-punct` No end mark on buttons / 버튼 끝 마침표·느낌표

- Severity: hint
- Applies to: button
- EN: Button and label text carries no period or exclamation mark.
- KO: 버튼·라벨 끝에 마침표·느낌표 없음
- Bad: `시작하기!`
- Good: `시작하기`
- Reason (EN): Labels are not sentences. Drop the end mark.
- Reason (KO): 라벨은 문장이 아님. 끝 부호 빼기

### `over-honorific` Needless honorific: 하실 수 / 불필요 높임: ~하실 수 있습니다

- Severity: hint
- Applies to: info, error
- EN: The service is the subject, not the guest. "하실 수 있습니다" can be "할 수 있습니다".
- KO: 사용자를 과하게 높임. 할 수 있습니다로 충분
- Bad: `여기서 확인하실 수 있습니다`
- Good: `여기서 확인할 수 있습니다`
- Reason (EN): The extra 시 adds distance. "할 수 있" is enough.
- Reason (KO): 시가 거리를 둠. "할 수 있"으로 충분

### `ending-mix` Mixed endings in one block / 한 묶음에 어미 섞임

- Severity: warn (checked per block)
- Applies to: info, error
- EN: One block, one ending: 해요체, 합니다체, 한다체 or noun form. A blank line starts a new block.
- KO: 한 묶음은 어미 하나로. 해요체·합니다체·한다체·명사형을 섞지 않기. 빈 줄이 묶음 경계
- Bad: `저장했어요 / 연결을 확인하십시오`
- Good: `저장했어요 / 연결을 확인해 주세요`
- Reason (EN): The block mixes endings. Pick one and keep it.
- Reason (KO): 묶음 안에 어미가 섞임. 하나로 맞추기

### `plain-ending` Plain (한다) ending / 한다체 어미

- Severity: hint
- Applies to: info, error
- EN: UI copy talks to the user. 한다체 reads like a diary or a manual.
- KO: 화면 문구는 사용자에게 말 건네는 자리. 한다체는 일기·설명서 어조
- Bad: `화면이 열린다`
- Good: `화면이 열려요`
- Reason (EN): 한다 style reads like a manual. Use 해요, 합니다 or noun form.
- Reason (KO): 한다체는 설명서 어조. 해요·합니다·명사형으로

## Tone and marks / 어조와 부호

### `hype` Hype words / 과장어

- Severity: warn
- Applies to: button, info, error
- EN: 혁신적, 획기적, 놀라운, 완벽한, 최고의 and similar. Strong words are removed, soft ones are flagged.
- KO: 혁신적·획기적·놀라운·완벽한·최고의 등. 센 말은 지우고, 약한 말은 표시만
- Bad: `혁신적인 기능으로 편하게`
- Good: `기능으로 편하게`
- Reason (EN): Claims without proof. Show the feature instead.
- Reason (KO): 근거 없는 수식어. 기능을 그대로 쓰기

### `exclaim` Exclamation overuse / 느낌표 남발

- Severity: warn
- Applies to: info, error
- EN: One "!" per line at most, and none in errors. Repeats become a period.
- KO: 한 줄에 느낌표 하나까지, 오류에는 없음. 반복은 마침표로
- Bad: `저장됐어요!! 확인해 보세요!`
- Good: `저장됐어요! 확인해 보세요.`
- Reason (EN): Too many "!" read as shouting. Keep one, or none in errors.
- Reason (KO): 느낌표가 많으면 소리 지르는 듯함. 하나만, 오류엔 없음

### `marks` Dots, tildes and jamo fillers / 말줄임·물결·ㅋㅋ

- Severity: hint
- Applies to: button, info, error
- EN: "..." becomes "…". "~~" becomes "~". ㅋㅋ, ㅎㅎ, ㅠㅠ are removed.
- KO: ... 는 …로, ~~는 ~로, ㅋㅋ·ㅎㅎ·ㅠㅠ는 지우기
- Bad: `불러오는 중...`
- Good: `불러오는 중…`
- Reason (EN): Use the single ellipsis character. Fillers do not fit product copy.
- Reason (KO): 말줄임은 … 한 글자로. 자모 반복은 제품 문구에 안 맞음

### `emdash` Em dash / 줄표(U+2014)

- Severity: hint
- Applies to: button, info, error
- EN: No em or en dash. Use a hyphen with spaces, a comma, or ~ for ranges.
- KO: 줄표·en 대시 쓰지 않기. 공백 하이픈, 쉼표, 범위는 ~
- Bad: `저장 (U+2014) 완료`
- Good: `저장 - 완료`
- Reason (EN): Dashes get swapped by tools and add noise. Use " - ", a comma or ~.
- Reason (KO): 도구가 줄표를 멋대로 바꿔 차이가 지저분해짐. 하이픈·쉼표·~로

## Spacing / 띄어쓰기

### `spacing-su` Spacing: ~ㄹ 수 있다 / 띄어쓰기: ~ㄹ 수 있다

- Severity: warn
- Applies to: button, info, error
- EN: "수" is a dependent noun. It takes a space on both sides.
- KO: "수"는 의존 명사. 앞뒤를 띄우기
- Bad: `볼수있어요`
- Good: `볼 수 있어요`
- Reason (EN): "수" is a dependent noun, spaced on both sides.
- Reason (KO): "수"는 의존 명사라 앞뒤 띄움

### `spacing-verb` Spacing: noun + 하다, 해 주세요 / 띄어쓰기: 명사+하다·해 주세요

- Severity: warn
- Applies to: button, info, error
- EN: "저장 하기" is one word: 저장하기. "해주세요" takes a space: 해 주세요.
- KO: "저장 하기"는 붙여 쓰기, "해주세요"는 띄어 쓰기
- Bad: `다운로드 하기 / 확인해주세요`
- Good: `다운로드하기 / 확인해 주세요`
- Reason (EN): 명사+하다 is one word. 해 주세요 is two.
- Reason (KO): 명사+하다는 한 단어. 해 주세요는 두 단어

### `spacing-unit` Spacing: number + unit / 띄어쓰기: 숫자+단위

- Severity: hint
- Applies to: button, info, error
- EN: Units attach to the number: 3개, 10분, 5%.
- KO: 단위는 숫자에 붙이기: 3개, 10분, 5%
- Bad: `3 개 남음 / 10 분`
- Good: `3개 남음 / 10분`
- Reason (EN): A unit sticks to its number in UI copy.
- Reason (KO): 화면 문구에서 단위는 숫자에 붙임

## Spelling / 맞춤법

### `spell` Common misspellings / 자주 틀리는 맞춤법

- Severity: warn
- Applies to: button, info, error
- EN: A short list: 안 돼요, 며칠, 할게요, 금세, 웬만하, 설거지 and similar.
- KO: 짧은 목록: 안 돼요·며칠·할게요·금세·웬만하·설거지 등
- Bad: `안되요 / 몇일 / 할께요`
- Good: `안 돼요 / 며칠 / 할게요`
- Reason (EN): Standard spelling differs from the usual slip.
- Reason (KO): 표준 표기와 다른 흔한 실수

## Tone and marks / 어조와 부호

### `error-tone` Error: blame or no next step / 오류: 탓하기·다음 행동 없음

- Severity: hint
- Applies to: error
- EN: Say what happened and what to do. Do not blame the user, do not stop at "an error occurred".
- KO: 무슨 일인지와 다음 행동을 쓰기. 사용자 탓 금지, "오류 발생"에서 멈추지 않기
- Bad: `잘못 입력하셨습니다 / 오류가 발생했습니다`
- Good: `이메일 형식을 확인해 주세요 / 저장하지 못했어요. 다시 시도해 주세요`
- Reason (EN): Blames the user or gives no next step. Name the problem, then the fix.
- Reason (KO): 사용자 탓이거나 다음 행동이 없음. 문제와 해결 방법을 함께

## Notes

- A blank line starts a new block. Ending mix is judged per block.
- Off switches are stored in the browser (localStorage key `tone.off`).
- Self test: `node tests.js` or open `tests.html`.
