import { useAuth } from "@/common/hooks"
import { ScrollArea } from "@/components/ui/scroll-area"
import { useGetPetsByOwnerUserId } from "../../application/queries";
import { CardMainPet, OwnerPetsEmpty } from "../components";
import { Error, Loading } from "@/common/presentation/components";
import { Button } from "@/components/ui/button";
import { PawPrint } from "lucide-react";
import { Link } from "react-router-dom";
import { routes } from "@/common/presentation/constants";
import { useGetAllClinics } from "@/features/clinics/application/queries";
import { useMemo } from "react";
import { ClinicOption } from "@/common/presentation/interfaces";

export const OwnerPetsView = () => {
    const { user } = useAuth();
    const { data, isLoading, error } = useGetPetsByOwnerUserId(user!);
    const { data: clinics, isLoading: isLoadingClinics } = useGetAllClinics();

    const clinicOptions = useMemo<ClinicOption[]>(() => {
        if (!clinics) return [];
        return clinics.map((c) => ({
            value: c.id,
            label: c.name,
            aditional: {
                address: c.address,
                phone: c.phone,
                email: c.email
            }
        }));
    }, [clinics])

    if (isLoading) {
        return <Loading />;
    }

    if (error) {
        return <Error message="Error al cargar mascotas" />;
    }



    return (
        <div className="flex flex-col gap-4 h-screen">
            <div className="flex justify-end">
                <Link to={`${routes.createPet.link}`}>
                    <Button className="cursor-pointer flex gap-3 px-8 py-6">
                        Agregar Mascota
                        <PawPrint className="text-main" />
                    </Button>
                </Link>
            </div>
            {!data || data.length === 0 ? (
                <OwnerPetsEmpty />
            ) : (
                <ScrollArea className="border rounded-xl">
                    <div className="grid grid-cols-1 max-lg:pb-24 md:grid-cols-2 lg:grid-cols-3 gap-8 p-4">
                        {data.map((pet) => (
                            <CardMainPet clinicOptions={clinicOptions} isLoadingClinics={isLoadingClinics} key={pet.id} pet={pet} />
                        ))}
                    </div>
                </ScrollArea>
            )}

        </div>
    )
}
