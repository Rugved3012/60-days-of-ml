"""Day 01: Fake news detection

Train a classifier that labels news articles as real or fake, report accuracy,
precision, recall and F1 on a held-out test set, and check whether the model is
learning the content or just a shortcut in the data.

Dataset: "Fake News Detection Dataset (English)", a cleaned split of the ISOT
fake-news corpus (~44k articles, OpenRAIL license):
https://huggingface.co/datasets/ErfanMoosaviMonazzah/fake-news-detection-dataset-English
Labels: 0 = fake, 1 = real.

Run from the repository root:
    python days/day-01-fake-news-detection/solution.py
The data (~116 MB) is downloaded into data/fake-news/ on the first run; data/ is
git-ignored.
"""

from __future__ import annotations

import urllib.request
from pathlib import Path

import joblib
import numpy as np
import pandas as pd
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import (
    accuracy_score,
    classification_report,
    confusion_matrix,
    f1_score,
)
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

BASE_URL = "https://huggingface.co/datasets/ErfanMoosaviMonazzah/fake-news-detection-dataset-English/resolve/main"
SPLITS = ("train", "validation", "test")
DATA_DIR = Path(__file__).resolve().parents[2] / "data" / "fake-news"
LABELS = {0: "fake", 1: "real"}
SEED = 42


# ---------------------------------------------------------------- data

def download_data() -> None:
    """Download the three TSV splits once."""
    DATA_DIR.mkdir(parents=True, exist_ok=True)
    for split in SPLITS:
        target = DATA_DIR / f"{split}.tsv"
        if target.exists():
            continue
        print(f"Downloading {split}.tsv ...")
        urllib.request.urlretrieve(f"{BASE_URL}/{split}.tsv", target)


def load_split(split: str) -> pd.DataFrame:
    df = pd.read_csv(DATA_DIR / f"{split}.tsv", sep="\t", index_col=0)
    df = df.dropna(subset=["text", "label"])
    df["title"] = df["title"].fillna("")
    df["label"] = df["label"].astype(int)
    df["content"] = df["title"] + ". " + df["text"]
    return df


# ------------------------------------------------------------ shortcut checks

def style_features(df: pd.DataFrame) -> np.ndarray:
    """Writing-style signals that say nothing about whether a story is true."""

    def caps_ratio(s: str) -> float:
        letters = [c for c in s if c.isalpha()]
        return sum(c.isupper() for c in letters) / len(letters) if letters else 0.0

    return np.column_stack([
        df["title"].map(caps_ratio),                          # SHOUTING HEADLINES
        df["title"].str.count("!"),                           # exclamation marks
        df["text"].str.len().map(np.log1p),                   # article length
        df["text"].str.count(r"\b\w+ (?:t|s)\b") / (df["text"].str.len() + 1) * 1000,  # "don t"-style apostrophe loss
        df["text"].str.contains("http|pic.twitter|@", regex=True).astype(int),  # links and handles
    ])


def subject_leak(train: pd.DataFrame) -> pd.DataFrame:
    """The 'subject' column uses different categories for real and fake stories."""
    return pd.crosstab(train["subject"], train["label"].map(LABELS))


# --------------------------------------------------------------- the model

def build_model(c: float):
    return make_pipeline(
        TfidfVectorizer(
            lowercase=True,
            stop_words="english",
            ngram_range=(1, 2),
            min_df=3,
            max_df=0.9,
            sublinear_tf=True,
            max_features=200_000,
        ),
        LogisticRegression(C=c, max_iter=2000, random_state=SEED),
    )


def strip_style(text: pd.Series) -> pd.Series:
    """Remove the easiest non-content cues: casing, punctuation, URLs and handles."""
    text = text.str.lower()
    text = text.str.replace(r"http\S+|pic\.twitter\.com\S+|@\w+", " ", regex=True)
    return text.str.replace(r"[^a-z\s]", " ", regex=True)


def top_words(model, n: int = 15) -> tuple[list[str], list[str]]:
    vec, clf = model.named_steps["tfidfvectorizer"], model.named_steps["logisticregression"]
    words = np.array(vec.get_feature_names_out())
    order = np.argsort(clf.coef_[0])
    return list(words[order[:n]]), list(words[order[-n:][::-1]])


def main() -> None:
    download_data()
    train, val, test = (load_split(s) for s in SPLITS)
    print(f"Articles: train {len(train):,} · validation {len(val):,} · test {len(test):,}")
    print("Class balance (train):", train["label"].map(LABELS).value_counts().to_dict(), "\n")

    # 1. Shortcut check: does the 'subject' column give the answer away?
    print("1) Subject column vs label (train):")
    print(subject_leak(train).to_string(), "\n")

    # 2. Shortcut check: how far does writing style alone get us?
    style = make_pipeline(StandardScaler(), LogisticRegression(max_iter=1000, random_state=SEED))
    style.fit(style_features(train), train["label"])
    style_acc = accuracy_score(test["label"], style.predict(style_features(test)))
    print(f"2) Style-only baseline (caps, '!', length, apostrophes, links): test accuracy {style_acc:.3f}\n")

    # 3. Main model: TF-IDF + logistic regression, C tuned on the validation split.
    best_c, best_f1 = None, -1.0
    for c in (0.5, 1.0, 2.0, 4.0, 8.0):
        model = build_model(c).fit(train["content"], train["label"])
        f1 = f1_score(val["label"], model.predict(val["content"]))
        print(f"   C={c:<4} validation F1 {f1:.4f}")
        if f1 > best_f1:
            best_c, best_f1 = c, f1
    print(f"   best C = {best_c}\n")

    model = build_model(best_c).fit(pd.concat([train["content"], val["content"]]),
                                     pd.concat([train["label"], val["label"]]))
    pred = model.predict(test["content"])
    print("3) TF-IDF + logistic regression on the test set:")
    print(classification_report(test["label"], pred, target_names=["fake", "real"], digits=4))
    print("Confusion matrix [rows = true fake/real, cols = predicted fake/real]:")
    print(confusion_matrix(test["label"], pred), "\n")

    # 4. Robustness: retrain with casing, punctuation, URLs and handles removed.
    plain = build_model(best_c).fit(strip_style(pd.concat([train["content"], val["content"]])),
                                     pd.concat([train["label"], val["label"]]))
    plain_acc = accuracy_score(test["label"], plain.predict(strip_style(test["content"])))
    print(f"4) Same model with style cues stripped: test accuracy {plain_acc:.4f}\n")

    fake_words, real_words = top_words(model)
    print("Words that push towards FAKE:", ", ".join(fake_words))
    print("Words that push towards REAL:", ", ".join(real_words), "\n")

    # 5. Try it on two headlines that are not in the dataset.
    examples = [
        "Senate passes budget bill after late-night vote, sending it to the president",
        "BREAKING: You won't BELIEVE what this politician just did!!! Share before it's deleted",
    ]
    for text, p in zip(examples, model.predict_proba(examples)[:, 1]):
        print(f"   P(real) = {p:.2f}  ·  {text}")

    joblib.dump(model, DATA_DIR / "fake_news_tfidf_logreg.joblib")
    print(f"\nSaved model to {DATA_DIR / 'fake_news_tfidf_logreg.joblib'}")


if __name__ == "__main__":
    main()
