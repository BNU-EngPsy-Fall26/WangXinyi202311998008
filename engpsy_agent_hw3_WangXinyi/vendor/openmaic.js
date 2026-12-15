// Adapted from THU-MAIC/OpenMAIC under MIT. See OpenMAIC-LICENSE.txt.
// lib/quiz/grading.ts, lib/quiz/view-state.ts (createQuizViewLifetime), packages/@openmaic/renderer/src/utils/spotlight-rect.ts


function arraysEqual(a          , b          )          {
  if (a.length !== b.length) return false;
  const sa = [...a].sort();
  const sb = [...b].sort();
  return sa.every((v, i) => v === sb[i]);
}

function toArray(v                               )           {
  if (!v) return [];
  return Array.isArray(v) ? v : [v];
}

/**
 * Whether a question is graded as open text (AI) rather than by exact
 * answer-key match. Classification is by the explicit `type` only: an
 * unanswered choice question (empty `answer`) is still a choice question and
 * must not be re-routed to AI grading. `hasAnswer` does not override the type.
 */
function isShortAnswer(q              )          {
  return q.type === 'short_answer';
}

/**
 * Resolve a PERSISTED answer-key entry to an option value. Exact, unique
 * alignment only (per review): an entry that exactly equals one option VALUE
 * resolves to it; one that exactly equals exactly one option LABEL resolves
 * to that option's value. Unknown or ambiguous entries stay unresolved —
 * no case folding, whitespace/Unicode normalization, or wrapper/prefix
 * interpretation is applied.
 *
 * This compatibility resolution exists for the stored key, whose form is
 * whatever the generator wrote. A learner submission is produced by the UI
 * from the option values themselves, so it is compared as-is — see
 * `gradeChoiceQuestions`.
 */
function resolveAnswerKeyToValue(q              , answer        )         {
  const opts = q.options ?? [];
  if (opts.length === 0) return answer;
  const valueMatches = opts.filter((o) => o.value === answer);
  if (valueMatches.length === 1) return valueMatches[0].value;
  const labelMatches = opts.filter((o) => o.label === answer);
  if (labelMatches.length === 1) return labelMatches[0].value;
  return answer;
}

/**
 * Review-UI projection of the same exact resolver used for grading: whether
 * an option's value is among the question's resolved correct-answer values.
 * Receives the question so label-stored keys resolve through the identical
 * exact/unique alignment instead of a separate fuzzy matcher.
 */
function answerIncludesOption(q              , optionValue        )          {
  return toArray(q.answer).some((a) => resolveAnswerKeyToValue(q, a) === optionValue);
}

/** Grade choice questions locally. Returns results only for non-short-answer questions. */
function gradeChoiceQuestions(
  questions                ,
  answers                                   ,
)                   {
  return questions
    .filter((q) => !isShortAnswer(q))
    .map((q) => {
      const pts = q.points ?? 1;
      // Compatibility resolution applies to the persisted key only. The
      // submission is a value the UI produced from the options, so resolving
      // it too would let a label (or any alias the key accepts) be submitted
      // and accepted as a different option.
      const userAnswer = toArray(answers[q.id]);
      const correctAnswer = toArray(q.answer).map((a) => resolveAnswerKeyToValue(q, a));
      const correct = correctAnswer.length > 0 && arraysEqual(userAnswer, correctAnswer);
      return {
        questionId: q.id,
        correct,
        status: correct ? ('correct'         ) : ('incorrect'         ),
        earned: correct ? pts : 0,
      };
    });
}

// Translation and transform-origin affect the center, which the browser already
// measures. Only the linear part is needed for center deltas and box dimensions.
function linearTransform(element         ) {
  let matrix                       ;
  for (let node                 = element; node; node = node.parentElement) {
    const transform = getComputedStyle(node).transform;
    if (transform && transform !== 'none') {
      const parent = new DOMMatrix(transform);
      matrix = matrix ? parent.multiply(matrix) : parent;
    }
  }
  if (matrix) return new DOMMatrix([matrix.a, matrix.b, matrix.c, matrix.d, 0, 0]);
}

/** Measure the target's rendered border box in the overlay's 0–100 viewBox. */
function measureSpotlightRect(overlay             , target         ) {
  const frame = overlay.getBoundingClientRect();
  const box = target.getBoundingClientRect();
  if (!frame.width || !frame.height) return null;

  const axes = linearTransform(overlay);
  if (!axes || (!axes.b && !axes.c && axes.a > 0 && axes.d > 0)) {
    return {
      x: ((box.left - frame.left) / frame.width) * 100,
      y: ((box.top - frame.top) / frame.height) * 100,
      w: (box.width / frame.width) * 100,
      h: (box.height / frame.height) * 100,
    };
  }

  if (!(target instanceof HTMLElement) || !overlay.clientWidth || !overlay.clientHeight)
    return null;
  // The center survives rotation, whereas the corners of a viewport-aligned
  // bounding rect no longer correspond to the corners of the target.
  const inverse = axes.inverse();
  const center = inverse.transformPoint({
    x: box.left + box.width / 2 - (frame.left + frame.width / 2),
    y: box.top + box.height / 2 - (frame.top + frame.height / 2),
  });
  const local = inverse.multiply(linearTransform(target));
  const width = Math.abs(local.a) * target.offsetWidth + Math.abs(local.c) * target.offsetHeight;
  const height = Math.abs(local.b) * target.offsetWidth + Math.abs(local.d) * target.offsetHeight;
  return {
    x: 50 + ((center.x - width / 2) / overlay.clientWidth) * 100,
    y: 50 + ((center.y - height / 2) / overlay.clientHeight) * 100,
    w: (width / overlay.clientWidth) * 100,
    h: (height / overlay.clientHeight) * 100,
  };
}

function createQuizViewLifetime()                   {
  let generation = 0;
  return {
    capture: () => generation,
    invalidate: () => {
      generation += 1;
    },
    isCurrent: (token) => token === generation,
  };
}

