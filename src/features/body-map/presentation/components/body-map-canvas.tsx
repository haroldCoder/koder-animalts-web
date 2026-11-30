import React, { useRef } from "react";
import { BodyFindingEntity, BodyMapTemplateEntity } from "../../domain/entities";
import { BodyView } from "../../domain/enums";
import { getBodyFindingStatusMeta, getBodyFindingTypeLabel } from "../constants";
import { resolveBodyMapSvgUrl } from "../utils";

interface BodyMapCanvasProps {
    view: BodyView;
    template?: BodyMapTemplateEntity;
    findings: BodyFindingEntity[];
    selectedFindingId?: string;
    isVeterinary?: boolean;
    onSelectPoint?: (coords: { x: number; y: number }) => void;
    onSelectFinding: (finding: BodyFindingEntity) => void;
}

export const BodyMapCanvas: React.FC<BodyMapCanvasProps> = ({
    view,
    template,
    findings,
    selectedFindingId,
    isVeterinary = false,
    onSelectPoint,
    onSelectFinding,
}) => {
    const containerRef = useRef<HTMLDivElement | null>(null);

    const handleCanvasClick = (e: React.MouseEvent<HTMLDivElement>) => {
        if (!isVeterinary || !onSelectPoint || !containerRef.current) return;
        const rect = containerRef.current.getBoundingClientRect();
        const x = Number(((e.clientX - rect.left) / rect.width).toFixed(3));
        const y = Number(((e.clientY - rect.top) / rect.height).toFixed(3));
        onSelectPoint({
            x: Math.max(0, Math.min(1, x)),
            y: Math.max(0, Math.min(1, y)),
        });
    };

    const viewFindings = findings.filter((f) => f.view === view);
    const svgSrc = resolveBodyMapSvgUrl(template?.svgUrl);

    return (
        <div className="space-y-2">
            <div
                ref={containerRef}
                onClick={handleCanvasClick}
                className={`relative w-full aspect-[3/2] rounded-xl border border-border bg-white bg-[linear-gradient(to_right,#f1f5f9_1px,transparent_1px),linear-gradient(to_bottom,#f1f5f9_1px,transparent_1px)] bg-[size:24px_24px] overflow-hidden ${isVeterinary ? "cursor-crosshair" : "cursor-default"
                    }`}
            >
                {svgSrc ? (
                    <img
                        src={svgSrc}
                        alt={`Mapa corporal ${view}`}
                        draggable={false}
                        className={`w-full h-full object-contain pointer-events-none select-none ${template?.mirrored ? "-scale-x-100" : ""
                            }`}
                    />
                ) : (
                    <div className="w-full h-full flex items-center justify-center text-xs text-muted-foreground">
                        Sin plantilla disponible para esta vista
                    </div>
                )}

                {viewFindings.map((finding, index) => {
                    const statusMeta = getBodyFindingStatusMeta(finding.status);
                    const isSelected = finding.id === selectedFindingId;
                    const leftPct = finding.x <= 1 ? finding.x * 100 : finding.x;
                    const topPct = finding.y <= 1 ? finding.y * 100 : finding.y;

                    return (
                        <button
                            key={finding.id}
                            type="button"
                            onClick={(e) => {
                                e.stopPropagation();
                                onSelectFinding(finding);
                            }}
                            style={{
                                left: `${leftPct}%`,
                                top: `${topPct}%`,
                            }}
                            title={finding.zone || getBodyFindingTypeLabel(finding.type)}
                            className={`absolute -translate-x-1/2 -translate-y-1/2 size-7 rounded-full border-2 text-xs font-bold shadow-md flex items-center justify-center transition-transform hover:scale-115 cursor-pointer ${statusMeta.pinClass
                                } ${isSelected ? "ring-4 ring-primary/40 scale-115" : ""}`}
                        >
                            {index + 1}
                        </button>
                    );
                })}
            </div>

            {isVeterinary && (
                <p className="text-xs text-muted-foreground text-center">
                    Haz clic sobre la cuadrícula para registrar un nuevo hallazgo clínico en esa posición, o selecciona un marcador existente para ver su detalle.
                </p>
            )}
        </div>
    );
};
