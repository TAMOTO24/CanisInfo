"use client";

import { useState } from "react";
import Link from "next/link";
import GuidePageShell, { LibraryNotice } from "@/components/GuidePageShell";
import useBreedLibrary from "@/components/useBreedLibrary";
import { questions, rankBreeds } from "@/components/breedMatch";
import { BreedImage } from "@/components/DogList";
import FractalBreedPhoto from "@/components/FractalBreedPhoto";
import BreedDetails from "@/components/BreedDetails";
import { ChromaticButton } from "@/components/reactdrops/chromatic-button";

export default function MatchPage() {
  const library = useBreedLibrary();
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState([]);
  const [selected, setSelected] = useState(null);
  const complete = step === questions.length;
  const question = questions[step];
  const matches = complete ? rankBreeds(library.breeds, answers).slice(0, 3) : [];
  const restart = () => { setAnswers([]); setStep(0); };

  return (
    <GuidePageShell eyebrow="BREED FINDER" title="Find Your Match" icon="✦"
      description="Answer four quick questions and discover breeds with tendencies that suit your lifestyle.">
      <section className="guide-panel match-panel">
        <div className="match-progress" aria-label={complete ? "Quiz complete" : `Question ${step + 1} of ${questions.length}`}>
          {questions.map((item, index) => <span key={item.title} className={index <= step ? "is-filled" : ""} />)}
        </div>
        {!complete ? (
          <div className="match-step" key={step}>
            <span className="guide-kicker">QUESTION {step + 1} OF {questions.length}</span>
            <h2>{question.title}</h2>
            <p>{question.description}</p>
            <div className="match-options" role="group" aria-label={question.title}>
              {question.options.map(([label], index) => (
                <button type="button" key={label} aria-pressed={answers[step] === index}
                  onClick={() => setAnswers((previous) => {
                    const next = [...previous]; next[step] = index; return next;
                  })}>
                  <span className="match-option-dot" aria-hidden="true" />{label}
                </button>
              ))}
            </div>
            <div className="match-actions">
              {step > 0 && <button type="button" className="guide-secondary" onClick={() => setStep(step - 1)}>← Back</button>}
              <ChromaticButton color="#a95b2e" colorMode="fixed" speed={0.45} borderRadius={28}
                entrance="none" disabled={answers[step] == null} onClick={() => setStep(step + 1)}>
                {step === questions.length - 1 ? "See matches →" : "Next question →"}
              </ChromaticButton>
            </div>
          </div>
        ) : (
          <div className="match-step">
            <span className="guide-kicker">✦ YOUR RESULTS</span>
            <h2>{matches.some(({ score }) => score != null) ? "Your closest matches" : "Explore these breeds"}</h2>
            <p>These are general tendencies. Every dog has its own personality and needs.</p>
            <LibraryNotice status={library.status} retry={library.retry} />
            {library.status === "ready" && (matches.length ? (
              <div className="match-results">
                {matches.map(({ breed, score }, index) => (
                  <article className="match-result" key={library.keyFor(breed)}>
                    <div className="match-result-photo">
                      {index === 0 ? <FractalBreedPhoto breed={breed} /> :
                        <BreedImage src={breed.image_url} name={breed.name} />}
                    </div>
                    <span className="guide-kicker">{score == null ? "SUGGESTION" : index === 0 ? "★ TOP MATCH" : `MATCH ${index + 1}`}</span>
                    <h3>{breed.name}</h3>
                    <p>{score == null ? "Explore this breed" : `${score}% preference match`}</p>
                    <div className="match-result-actions">
                      <button type="button" onClick={() => setSelected(breed)}>View profile</button>
                      <button type="button" aria-pressed={library.favorites.includes(library.keyFor(breed))}
                        aria-label={`Toggle favorite for ${breed.name}`}
                        onClick={() => library.toggleFavorite(library.keyFor(breed))}>
                        {library.favorites.includes(library.keyFor(breed)) ? "♥" : "♡"}
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            ) : <p>No matching breed profiles are available yet. <Link href="/breeds">Browse breeds</Link></p>)}
            <div className="match-actions">
              <button type="button" className="guide-secondary" onClick={() => setStep(step - 1)}>← Edit answers</button>
              <button type="button" className="guide-secondary" onClick={restart}>↺ Start again</button>
            </div>
          </div>
        )}
      </section>
      {selected && <BreedDetails breed={selected} onClose={() => setSelected(null)} />}
    </GuidePageShell>
  );
}
