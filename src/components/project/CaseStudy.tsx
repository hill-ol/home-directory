import Image from "next/image";
import type { CSSProperties, ReactNode } from "react";

import Pill from "@/components/Pill";
import type { Contribution, Shot, StackGroup } from "@/content/projects";
import { color, hairline, line, text } from "@/lib/theme";

const isTall = (shot: Shot) => shot.height > shot.width;

const sectionHeading: CSSProperties = {
    ...text.heading,
    fontSize: "26px",
    color: color.ink,
    margin: "0 0 16px",
};

const itemHeading: CSSProperties = {
    ...text.heading,
    fontSize: "19px",
    color: color.ink,
    margin: "0 0 8px",
};

const shotStyle: CSSProperties = {
    display: "block",
    width: "100%",
    height: "auto",
    borderRadius: "8px",
    border: hairline(line.card),
    backgroundColor: color.surfaceSunken,
};

export function CaseSection({
                                title,
                                children,
                            }: {
    title: string;
    children: ReactNode;
}) {
    return (
        <section style={{ marginBottom: "48px" }}>
            <h2 style={sectionHeading}>{title}</h2>
            {children}
        </section>
    );
}

export function ShotStrip({ shots }: { shots: Shot[] }) {
    const columns = shots.every(isTall) ? Math.min(shots.length, 3) : 1;

    return (
        <div
            style={{
                display: "grid",
                gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`,
                gap: "12px",
                marginBottom: "40px",
            }}
        >
            {shots.slice(0, columns).map((shot) => (
                <Image
                    key={shot.src}
                    src={shot.src}
                    alt={shot.alt}
                    width={shot.width}
                    height={shot.height}
                    loading="eager"
                    sizes={`(max-width: 680px) ${Math.round(100 / columns)}vw, ${Math.round(632 / columns)}px`}
                    style={shotStyle}
                />
            ))}
        </div>
    );
}

export function ProblemSolution({
                                    problem,
                                    solution,
                                }: {
    problem: string;
    solution: string;
}) {
    return (
        <div
            style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
                gap: "24px 32px",
                marginBottom: "48px",
            }}
        >
            {[
                { title: "The problem", body: problem },
                { title: "The solution", body: solution },
            ].map(({ title, body }) => (
                <div key={title}>
                    <h2 style={sectionHeading}>{title}</h2>
                    <p style={{ ...text.body, margin: 0, color: color.ink }}>{body}</p>
                </div>
            ))}
        </div>
    );
}

export function Contributions({ items }: { items: Contribution[] }) {
    return (
        <div
            style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
                gap: "12px",
            }}
        >
            {items.map((item) => (
                <article
                    key={item.title}
                    style={{
                        padding: "20px",
                        backgroundColor: color.card,
                        border: hairline(line.card),
                        borderRadius: "10px",
                    }}
                >
                    <h3 style={itemHeading}>{item.title}</h3>
                    <p
                        style={{
                            ...text.body,
                            color: color.inkSecondary,
                            margin: item.tags.length > 0 ? "0 0 14px" : 0,
                        }}
                    >
                        {item.body}
                    </p>
                    {item.tags.length > 0 && (
                        <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
                            {item.tags.map((tag) => (
                                <Pill key={tag}>{tag}</Pill>
                            ))}
                        </div>
                    )}
                </article>
            ))}
        </div>
    );
}

export function Walkthrough({ steps }: { steps: Shot[] }) {
    return (
        <ol
            style={{
                listStyle: "none",
                margin: 0,
                padding: 0,
                display: "grid",
                gap: "32px",
            }}
        >
            {steps.map((step) => {
                const tall = isTall(step);

                return (
                    <li
                        key={step.src}
                        style={{
                            display: "grid",
                            gridTemplateColumns: tall ? "minmax(120px, 200px) 1fr" : "1fr",
                            gap: tall ? "24px" : "12px",
                            alignItems: "center",
                        }}
                    >
                        <Image
                            src={step.src}
                            alt={step.alt}
                            width={step.width}
                            height={step.height}
                            sizes={tall ? "200px" : "(max-width: 680px) 100vw, 632px"}
                            style={shotStyle}
                        />
                        <div>
                            <h3 style={itemHeading}>{step.title}</h3>
                            {step.caption && (
                                <p style={{ ...text.body, margin: 0, color: color.inkSecondary }}>
                                    {step.caption}
                                </p>
                            )}
                        </div>
                    </li>
                );
            })}
        </ol>
    );
}

export function StackGroups({ groups }: { groups: StackGroup[] }) {
    return (
        <dl style={{ margin: 0, borderBottom: hairline(line.divider) }}>
            {groups.map((group) => (
                <div
                    key={group.group}
                    style={{
                        display: "grid",
                        gridTemplateColumns: "minmax(90px, 140px) 1fr",
                        gap: "16px",
                        padding: "14px 0",
                        borderTop: hairline(line.divider),
                    }}
                >
                    <dt style={{ ...text.body, color: color.inkSecondary }}>{group.group}</dt>
                    <dd style={{ margin: 0, display: "grid", gap: "6px" }}>
                        {group.items.map((item) => (
                            <div key={item.name} style={{ ...text.body, color: color.ink }}>
                                {item.name}
                                <span style={{ color: color.inkSecondary }}>: {item.why}</span>
                            </div>
                        ))}
                    </dd>
                </div>
            ))}
        </dl>
    );
}