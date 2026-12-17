import PropTypes from "prop-types";
import { PencilSquareIcon } from "@heroicons/react/24/outline";
import ModifieProduit from "../form/modifieproduit";
import AppModal from "./app-modal";

/* Modale « Modifier le produit » — gabarit partagé. */
export function Modaleditproduit({ handletoast, ProductId, open, onOpenChange, onModifie }) {
  return (
    <AppModal
      libelle="Modifier le produit"
      Icone={PencilSquareIcon}
      Forme={ModifieProduit}
      propsForme={{ handletoast, ProductId: ProductId, onModifie }}
      taille="xl"
      iconeSeul
      open={open}
      onOpenChange={onOpenChange}
    />
  );
}

Modaleditproduit.propTypes = {
  handletoast: PropTypes.func,
  ProductId: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
  open: PropTypes.bool,
  onOpenChange: PropTypes.func,
  onModifie: PropTypes.func,
};

export default Modaleditproduit;
