import { PawPrint } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { routes } from "@/common/presentation/constants";

export const OwnerPetsEmpty = () => {
    return (
        <div className="flex flex-1 flex-col items-center justify-center rounded-xl border border-dashed p-8 text-center">
            <PawPrint className="text-muted-foreground size-20 mb-4 opacity-20" />
            <h3 className="text-xl font-semibold text-foreground mb-2">
                No tienes mascotas registradas
            </h3>
            <p className="text-muted-foreground text-sm max-w-md mb-6">
                Aún no has agregado ninguna mascota a tu cuenta. Registra a tu primera mascota para gestionar sus citas, documentos e historial médico.
            </p>
            <Link to={`${routes.createPet.link}`}>
                <Button className="cursor-pointer flex gap-2">
                    <PawPrint className="size-4" />
                    Agregar Mascota
                </Button>
            </Link>
        </div>
    );
};
