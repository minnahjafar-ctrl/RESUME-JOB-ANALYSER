from flask import Flask, render_template, request,jsonify
import nltk
from nltk.corpus import stopwords
from nltk.tokenize import word_tokenize

# Download NLP resources (first run only)
nltk.download('punkt')
nltk.download('punkt_tab')
nltk.download('stopwords')
nltk.download('averaged_perceptron_tagger')
nltk.download('averaged_perceptron_tagger_eng')

app = Flask(__name__)

# Words we want to ignore (not skills)
custom_ignore_words = {
    "apply","work","working","per","month","year","years","experience",
    "salary","bonus","benefits","schedule","shift","day","food",
    "rent","housing","due","joining","resume","post","preferred",
    "eligible","temporarily","remotely","types","total","pay","yes",
    "hire","hiring","need","required","must","good","great","plus"
}

# -------- Extract Important Keywords ----------
def extract_keywords(text):
    text = text.lower()
    words = word_tokenize(text)

    stop_words = set(stopwords.words("english"))

    filtered = [
        w for w in words
        if w.isalpha()
        and w not in stop_words
        and w not in custom_ignore_words
        and len(w) > 2
    ]

    tagged_words = nltk.pos_tag(filtered)

    keywords = [
        w for (w, tag) in tagged_words
        if tag.startswith("NN")     # only noun skills
    ]

    return keywords


# -------- Main Analyzer ----------
def analyze(resume_text, job_text):
    resume_keywords = set(extract_keywords(resume_text))
    job_keywords = set(extract_keywords(job_text))

    matching = resume_keywords.intersection(job_keywords)
    missing = job_keywords.difference(resume_keywords)

    score = (len(matching) / len(job_keywords) * 100) if len(job_keywords) else 0
    return round(score, 2), matching, missing


# -------- Flask Routes ----------
@app.route("/", methods=["GET","POST"])
def home():
    if request.method == "POST":
        resume = request.form["resume"]
        job = request.form["job"]

        score, match, missing = analyze(resume, job)

        return jsonify({
            "score": round(score, 2),
            "matching": list(match),
            "missing": list(missing)
        })

    return render_template("index.html")



if __name__ == "__main__":
    app.run(debug=True)