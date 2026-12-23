import { experience } from "@/content/site";
import { Tile } from "./tile";

/** One big number, then every job: what you were in black, what you did in grey. */
export function ExperienceCard() {
  return (
    <Tile id="experience" aria-labelledby="experience-title">
      <h2 id="experience-title" className="h-title stat">
        <span>{experience.total}</span> {experience.field}.
      </h2>
      <ol role="list" className="jobs">
        {experience.jobs.map((job) => (
          <li key={job.from}>
            <p className="h-small">
              {job.from}–{job.to}
            </p>
            <div className="h-lead">
              <h3>
                {job.title}, {job.org}.
              </h3>{" "}
              {/* "I" stays with the word after it, never alone at a line's end */}
              <p>{job.did.replace(/\bI /g, "I\u00a0")}</p>
            </div>
          </li>
        ))}
      </ol>
    </Tile>
  );
}
