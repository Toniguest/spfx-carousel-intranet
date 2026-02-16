import * as React from "react";
import styles from "./CarouselViewport.module.scss";
import { DefaultButton, IconButton } from "@fluentui/react";
import { CarouselItem } from "../types/CarouselItem";

export interface CarouselViewportProps {
    viewportRef: React.RefObject<HTMLDivElement> | undefined;
    items: CarouselItem[];            // già filtrati
    index: number;
    setIndex: React.Dispatch<React.SetStateAction<number>>;
    clamp: (n: number) => number;

    selectedTag: string;
    tags: string[];
    onSelectTag: (tag: string) => void;

    favorites: Record<number, boolean>;
    likeCounts: Record<number, number>;
    onToggleFav: (id: number) => void;

    drag: {
        isDragging: boolean;
        dragPx: number;
        bind: {
            onPointerDown: (e: React.PointerEvent<HTMLElement>) => void;
            onPointerMove: (e: React.PointerEvent<HTMLElement>) => void;
            onPointerUp: (e: React.PointerEvent<HTMLElement>) => void;
            onPointerCancel: (e: React.PointerEvent<HTMLElement>) => void;
        };
    };
}

export function CarouselViewport(p: CarouselViewportProps): React.ReactElement {
    const active = p.items[p.index];

    return (
        <div ref={p.viewportRef} className={styles.viewport}>
            <div className={styles.overlayTop}>
                <div className={styles.breadcrumb}>
                    {active?.category ? `In evidenza > ${active.category}` : "In evidenza"}
                </div>

                <div className={styles.tags}>
                    {p.tags.map(t => (
                        <DefaultButton
                            key={t}
                            text={t}
                            onClick={() => p.onSelectTag(t)}
                            className={`${styles.tagBtn} ${t === p.selectedTag ? styles.tagBtnActive : ""}`}
                        />
                    ))}

                    <IconButton
                        className={styles.addTagBtn}
                        iconProps={{ iconName: "Add" }}
                        ariaLabel="Aggiungi filtro"
                        onClick={() => {/* TODO */ }}
                    />
                </div>
            </div>

            <div
                className={styles.track}
                {...p.drag.bind}
                style={{
                    transform: `translate3d(calc(-${p.index * 100}% + ${p.drag.dragPx}px), 0, 0)`,
                    transition: p.drag.isDragging ? "none" : undefined
                }}
            >
                {p.items.map(it => {
                    const isFav = !!p.favorites[it.id];
                    const count = p.likeCounts[it.id] ?? (it.likeCount ?? 0);
                    const url = it.imageUrl || `https://picsum.photos/seed/carousel-${it.id}/1400/700`;

                    return (
                        <div
                            key={it.id}
                            className={styles.slide}
                            style={{
                                backgroundImage: `linear-gradient(90deg, rgba(0,0,0,.75), rgba(0,0,0,.15)), url('${url}')`
                            }}
                        >
                            <div className={styles.slideContent}>
                                <h1 className={styles.title}>{it.title}</h1>
                                {it.description && <p className={styles.description}>{it.description}</p>}

                                <div className={styles.actionsRow}>
                                    {it.linkUrl && (
                                        <a className={styles.primaryCta} href={it.linkUrl} target="_blank" rel="noreferrer">
                                            Leggi
                                        </a>
                                    )}
                                </div>
                            </div>

                            <button
                                type="button"
                                className={styles.likes}
                                aria-pressed={isFav}
                                aria-label={isFav ? "Rimuovi dai preferiti" : "Aggiungi ai preferiti"}
                                onClick={() => p.onToggleFav(it.id)}
                            >
                                <span className={`${styles.heart} ${isFav ? styles.heartOn : ""}`}>♥</span>
                                <span className={styles.likeCount}>{count}</span>
                            </button>
                        </div>
                    );
                })}
            </div>

            {p.items.length > 1 && (
                <div className={styles.bottomCenter}>
                    <IconButton
                        className={styles.navBottom}
                        iconProps={{ iconName: "ChevronLeft" }}
                        ariaLabel="Precedente"
                        onClick={() => p.setIndex(i => p.clamp(i - 1))}
                    />

                    <div className={styles.dots} aria-label="Selettore slide">
                        {p.items.map((_, i) => (
                            <button
                                key={i}
                                type="button"
                                className={`${styles.dot} ${i === p.index ? styles.dotActive : ""}`}
                                onClick={() => p.setIndex(i)}
                                aria-label={`Vai alla slide ${i + 1}`}
                            />
                        ))}
                    </div>

                    <IconButton
                        className={styles.navBottom}
                        iconProps={{ iconName: "ChevronRight" }}
                        ariaLabel="Successiva"
                        onClick={() => p.setIndex(i => p.clamp(i + 1))}
                    />
                </div>
            )}
        </div>
    );
}