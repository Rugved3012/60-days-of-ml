# Day 01: Fake news detection

**Kick-off project · Applied ML (NLP text classification)**

| Test accuracy | F1 (fake) | F1 (real) | Errors on 8,267 test articles |
|---|---|---|---|
| **99.29%** | 0.9931 | 0.9926 | 59 |

…but the more interesting result is *why* it scores that high. See [What the model really learned](#what-the-model-really-learned).

## Task

Train a classifier that labels news articles as real or fake. Use TF-IDF features with logistic regression on ~44k labelled articles, report accuracy, precision, recall and F1 on a held-out test set, and check whether the model is learning the content or just a shortcut in the data.

## Data

[Fake News Detection Dataset (English)](https://huggingface.co/datasets/ErfanMoosaviMonazzah/fake-news-detection-dataset-English), a cleaned split of the ISOT fake-news corpus (OpenRAIL license).

| Split | Articles | Fake | Real |
|---|---|---|---|
| Train | 30,000 | 15,478 | 14,522 |
| Validation | 6,000 | – | – |
| Test | 8,267 | 4,284 | 3,983 |

The classes are roughly balanced, so accuracy is a fair headline metric. The script downloads the data into `data/fake-news/`, which is git-ignored.

## Approach

1. **Combine title and body** into one text field per article.
2. **TF-IDF features:** single words and two-word phrases (1–2 grams), English stop words removed, sub-linear term frequency, terms in at least 3 articles, capped at 200k features.
3. **Logistic regression**, with the regularization strength `C` picked on the validation split (tried 0.5, 1, 2, 4, 8; best was **C = 4**, validation F1 0.9895). The final model is retrained on train + validation and scored once on the test set.
4. **Shortcut checks**, because a ~99% score on a real-world problem is a reason to be suspicious, not to celebrate:
   - Does the `subject` column give the answer away?
   - How far does a model get using **only writing style** (ALL-CAPS headlines, `!` count, length, missing apostrophes, links) and none of the words?
   - Does accuracy drop if casing, punctuation, URLs and @handles are stripped?
   - Which words carry the most weight for each class?

Run it from the repo root with `python days/day-01-fake-news-detection/solution.py`. The full output is in [results.txt](results.txt).

## Results

**Main model on the test set**

| | Precision | Recall | F1 |
|---|---|---|---|
| Fake | 0.9930 | 0.9932 | 0.9931 |
| Real | 0.9927 | 0.9925 | 0.9926 |

Confusion matrix: 4,255 fake and 3,953 real correctly classified; 29 fake articles called real, 30 real articles called fake.

**Shortcut checks**

| Check | Result |
|---|---|
| `subject` column vs label | Separates the classes **perfectly**: every `politicsNews`/`worldnews` article is real, every other subject is fake. (Not used as a feature.) |
| Style-only model (5 numbers per article, no words) | **98.3%** test accuracy |
| Model with casing, punctuation, URLs and handles stripped | 99.29%, unchanged |

## What the model really learned

The words with the most weight tell the story:

- **Pushes towards real:** *said, reuters, told reuters, said statement, spokesman, minister*, and the weekdays *monday … friday*
- **Pushes towards fake:** *video, watch, featured image, getty, read, breaking, just, com*

Those aren't markers of truth; they're markers of **where the article came from**. Every "real" article in this dataset is a Reuters wire story, written in neutral agency style with attributed quotes and dates. Every "fake" article comes from a handful of partisan sites, with embedded videos, image credits and calls to "watch" or "read more".

So the model is mostly a very good **Reuters-vs-blog style detector**. A style-only model with five numbers already reaches 98.3%. Stripping punctuation and casing changes nothing because TF-IDF never relied on them; the giveaway is the vocabulary itself.

The two hand-written headlines show the same thing. A neutral, factual-sounding headline gets only **P(real) = 0.58**, because it lacks the Reuters cues. A clickbait headline gets **0.00**, which is right, but for stylistic reasons, not because anything was fact-checked.

## What I learned

- **A 99% score is a question, not an answer.** Checking a simple baseline and a "cheating" feature (`subject`) took minutes and changed how I read the results completely.
- **Datasets carry their collection process with them.** When each class comes from different sources, a model learns to tell the sources apart.
- **Linear models are easy to inspect.** Logistic-regression weights made the shortcut visible straight away; a black-box model would have hidden it.
- **Pick hyperparameters on validation data and touch the test set once.** Here C went from 0.5 to 4, raising validation F1 from 0.980 to 0.990.
- **Next time:** test on news from a *different* source (for example, real articles not from Reuters), or remove source-identifying phrases first, to measure how much the model really understands content.
