import * as React from "react";
import styles from "./SidePreview.module.scss";
import { CarouselItem } from "../types/CarouselItem";

export type Side = "left" | "right";

export interface SidePreviewProps {
    side: Side;
    item?: CarouselItem;
    likeCount?: number;
    visible: boolean;
    onClick: () => void;
}

export function SidePreview(props: SidePreviewProps): React.ReactElement | null {
    const { side, item, visible, onClick } = props;
    if (!visible || !item) return null;

    const url = item.imageUrl || `https://picsum.photos/seed/carousel-${item.id}/300/600`;
    const style: React.CSSProperties = {
        backgroundImage: `linear-gradient(90deg, rgba(0,0,0,.60), rgba(0,0,0,.25)), url('${url}')`
    };

    return (
        <button
            type="button"
            className={`${styles.sidePreview} ${side === "left" ? styles.left : styles.right}`}
            style={style}
            onClick={onClick}
            aria-label={`${side === "left" ? "Vai alla notizia precedente" : "Vai alla prossima notizia"}: ${item.title}`}
        >
            <span className={styles.overlay} />
            <span className={styles.badge}>{item.category ?? ""}</span>
            <span className={styles.title}>{item.title}</span>
            <span className={styles.likesReadOnly} aria-label={`Mi piace: ${props.likeCount ?? 0}`}>
                <span className={styles.heart}>♥</span>
                <span className={styles.likeCount}>{props.likeCount ?? 0}</span>
            </span>
        </button>
    );
}