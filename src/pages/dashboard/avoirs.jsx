import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import Swal from "sweetalert2";
import { toast } from "react-toastify";
import {
  ArrowDownTrayIcon,
  ArrowPathIcon,
  ArrowTopRightOnSquareIcon,
  BanknotesIcon,
  CheckCircleIcon,
  DocumentTextIcon,
  ExclamationTriangleIcon,
  MagnifyingGlassIcon,
  PlusIcon,
  ReceiptRefundIcon,
  XMarkIcon,
} from "@heroicons/react/24/outline";

const API = import.meta.env.VITE_API_URL;

async function appelApi(chemin, options = {}) {
  const token = localStorage.getItem("token");
  const entetes = { Authorization: `Bearer ${token}` };
  if (options.body) entetes["Content-Type"] = "application/json";
  const reponse = await fetch(`${API}/api/v1${chemin}`, {
    ...options,
    headers: { ...entetes, ...(options.headers || {}) },
  });
  const json = await reponse.json().catch(() => ({}));
  if (!reponse.ok) throw new Error(json.erreur || json.message || "Une erreur est survenue.");
  return json;
}

function fcfa(valeur) {
  return `${Number(valeur || 0).toLocaleString("fr-FR", { maximumFractionDigits: 2 })} F`;
}

function dateFr(valeur) {
  if (!valeur) return "—";
  const d = new Date(valeur);
  if (Number.isNaN(d.getTime())) return String(valeur);
  return d.toLocaleDateString("fr-FR", { day: "2-digit", month: "short", year: "numeric" });
}

function nomClient(facture) {
  return [facture.clientnom, facture.clientprenom].filter(Boolean).join(" ") || "Client de passage";
}

function referenceFacture(facture) {
  const code = facture.invoice_code || "";
  const type = facture.invoice_type || "FV";
  if (code) return `${type}${code}`;
  return `${type}-${String(facture.id || 0).padStart(5, "0")}`;
}

function statutFacture(facture) {
  const total = Number(facture.montant_total || 0);
  const avoirs = Number(facture.montant_avoir_calcule ?? facture.montant_avoir ?? 0);
  if (avoirs <= 0.009) {
    return { label: "Facturée", classe: "bg-emerald-50 text-emerald-700 ring-emerald-200" };
  }
  if (avoirs >= total - 0.009) {
    return { label: "Soldée par avoir", classe: "bg-rose-50 text-rose-700 ring-rose-200" };
  }
  return { label: "Avoir partiel", classe: "bg-amber-50 text-amber-700 ring-amber-200" };
}

function badgeAvoir(statut) {
  if (statut === "ANNULE") return { label: "Annulé", classe: "bg-ink-100 text-ink-600 ring-ink-200" };
  return { label: "Émis", classe: "bg-brand-50 text-brand-700 ring-brand-200" };
}

function calculerTotaux(lignes, remisePourcent = 0) {
  let ht = 0;
  let tva = 0;
  let aib = 0;
  for (const ligne of lignes) {
    if (!ligne.coche) continue;
    const quantite = Math.min(Number(ligne.quantiteAvoir || 0), Number(ligne.quantite || 0));
    const base = Math.max(0, quantite * Number(ligne.prix_unitaire || 0));
    ht += base;
    const groupe = String(ligne.tax_group || "A").toUpperCase();
    if (groupe === "B" || groupe === "D") tva += base * 0.18;
    if (groupe === "AIBA") aib += base * 0.01;
    if (groupe === "AIBB") aib += base * 0.05;
  }
  const sousTotal = ht + tva + aib;
  const tauxRemise = Math.min(100, Math.max(0, Number(remisePourcent) || 0));
  const remise = sousTotal * (tauxRemise / 100);
  const total = sousTotal - remise;
  return { ht, tva, aib, remise, total };
}

function CarteKpi({ titre, valeur, detail, icone: Icone, couleur = "brand" }) {
  const classes = {
    brand: "bg-brand-50 text-brand-600 ring-brand-100",
    accent: "bg-accent-50 text-accent-600 ring-accent-100",
    rose: "bg-rose-50 text-rose-600 ring-rose-100",
    amber: "bg-amber-50 text-amber-600 ring-amber-100",
  };
  return (
    <div className="lg-card p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[12px] font-semibold uppercase tracking-wider text-ink-400">{titre}</p>
          <p className="mt-2 font-display text-xl font-extrabold text-ink-900 tabular">{valeur}</p>
          {detail ? <p className="mt-1 text-[12px] text-ink-500">{detail}</p> : null}
        </div>
        <span className={`lg-icon-chip h-10 w-10 ring-1 ring-inset ${classes[couleur]}`}>
          <Icone className="h-5 w-5" />
        </span>
      </div>
    </div>
  );
}

export default function Avoirs() {
  const [factures, setFactures] = useState([]);
  const [avoirs, setAvoirs] = useState([]);
  const [chargement, setChargement] = useState(true);
  const [recherche, setRecherche] = useState("");
  const [modalOuvert, setModalOuvert] = useState(false);
  const [factureActive, setFactureActive] = useState(null);
  const [lignes, setLignes] = useState([]);
  const [motif, setMotif] = useState("");
  const [format, setFormat] = useState("A4");
  const [chargementLignes, setChargementLignes] = useState(false);
  const [enregistrement, setEnregistrement] = useState(false);

  const charger = useCallback(async () => {
    setChargement(true);
    try {
      const [listeFactures, listeAvoirs] = await Promise.all([
        appelApi("/facture/listall"),
        appelApi("/avoir/listall"),
      ]);
      setFactures(Array.isArray(listeFactures) ? listeFactures : []);
      setAvoirs(Array.isArray(listeAvoirs) ? listeAvoirs : []);
    } catch (e) {
      toast.error(e.message);
    } finally {
      setChargement(false);
    }
  }, []);

  useEffect(() => {
    charger();
  }, [charger]);

  const facturesFiltrees = useMemo(() => {
    const terme = recherche.trim().toLowerCase();
    if (!terme) return factures;
    return factures.filter((f) => {
      const texte = [
        referenceFacture(f),
        nomClient(f),
        f.clientifu,
        f.statut,
      ].join(" ").toLowerCase();
      return texte.includes(terme);
    });
  }, [factures, recherche]);

  const totaux = useMemo(() => {
    const facture = factures.reduce((somme, f) => somme + Number(f.montant_total || 0), 0);
    const avoir = avoirs
      .filter((a) => a.statut !== "ANNULE")
      .reduce((somme, a) => somme + Number(a.montant_total || 0), 0);
    return { facture, avoir, net: facture - avoir };
  }, [factures, avoirs]);

  const ouvrirCreation = async (facture) => {
    setFactureActive(facture);
    setMotif("");
    setFormat("A4");
    setLignes([]);
    setModalOuvert(true);
    setChargementLignes(true);
    try {
      const json = await appelApi(`/avoir/facture/${facture.id}`);
      const source = (json.lignes || []).map((ligne) => ({
        ...ligne,
        designation: ligne.designation || `Article #${ligne.produit_id || ligne.id}`,
        quantite: Number(ligne.quantite || 0),
        quantiteAvoir: Number(ligne.quantite || 0),
        prix_unitaire: Number(ligne.prix_unitaire || 0),
        tax_group: ligne.tax_group || "A",
        coche: false,
      }));
      setLignes(source);
      setFactureActive((prev) => ({ ...prev, ...json.facture, disponible: json.disponible, reference: json.reference }));
    } catch (e) {
      toast.error(e.message);
      setModalOuvert(false);
    } finally {
      setChargementLignes(false);
    }
  };

  const fermerModal = () => {
    if (enregistrement) return;
    setModalOuvert(false);
    setFactureActive(null);
    setLignes([]);
    setMotif("");
  };

  const basculerLigne = (index) => {
    setLignes((prev) =>
      prev.map((ligne, i) =>
        i === index
          ? {
              ...ligne,
              coche: !ligne.coche,
              quantiteAvoir: !ligne.coche ? ligne.quantite : 0,
            }
          : ligne
      )
    );
  };

  const changerQuantite = (index, valeur) => {
    setLignes((prev) =>
      prev.map((ligne, i) => {
        if (i !== index) return ligne;
        const quantite = Math.max(0, Math.min(Number(valeur || 0), Number(ligne.quantite || 0)));
        return { ...ligne, quantiteAvoir: quantite, coche: quantite > 0 };
      })
    );
  };

  const toutSelectionner = () => {
    setLignes((prev) =>
      prev.map((ligne) => ({
        ...ligne,
        coche: true,
        quantiteAvoir: Number(ligne.quantite || 0),
      }))
    );
  };

  const totauxAvoir = useMemo(
    () => calculerTotaux(lignes, Number(factureActive?.remise || 0)),
    [lignes, factureActive]
  );
  const disponible = Number(factureActive?.disponible ?? 0);

  const soumettre = async (e) => {
    e.preventDefault();
    if (!motif.trim()) return toast.error("Le motif de l'avoir est obligatoire.");
    const selection = lignes.filter((ligne) => ligne.coche && Number(ligne.quantiteAvoir) > 0);
    if (!selection.length) return toast.error("Sélectionnez au moins un article à créditer.");
    if (totauxAvoir.total > disponible + 0.01) {
      return toast.error(`Le montant dépasse le disponible (${fcfa(disponible)}).`);
    }

    setEnregistrement(true);
    try {
      const json = await appelApi("/avoir/create", {
        method: "POST",
        body: JSON.stringify({
          facture_id: factureActive.id,
          motif: motif.trim(),
          format,
          items: selection.map((ligne) => ({
            produit_id: ligne.produit_id,
            designation: ligne.designation,
            quantite: Number(ligne.quantiteAvoir),
            prix_unitaire: Number(ligne.prix_unitaire),
            tax_group: ligne.tax_group,
          })),
        }),
      });
      toast.success(`Avoir ${json.avoir?.numero || ""} créé.`);
      fermerModal();
      await charger();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setEnregistrement(false);
    }
  };

  const annuler = async (avoir) => {
    const ok = await Swal.fire({
      title: "Annuler cet avoir ?",
      text: `L'avoir ${avoir.numero} sera marqué annulé et la facture recalculée.`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Annuler l'avoir",
      cancelButtonText: "Retour",
      confirmButtonColor: "#b91c1c",
    });
    if (!ok.isConfirmed) return;
    try {
      await appelApi("/avoir/annuler", { method: "POST", body: JSON.stringify({ id: avoir.id }) });
      toast.success("Avoir annulé.");
      await charger();
    } catch (e) {
      toast.error(e.message);
    }
  };

  return (
    <div className="mb-10 flex flex-col gap-6 animate-fade-in">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="mb-2 flex items-center gap-2 text-[12px] font-semibold uppercase tracking-wider text-brand-600">
            <ReceiptRefundIcon className="h-4 w-4" />
            Facturation
          </div>
          <h1 className="lg-page-title">Avoirs & notes de crédit</h1>
          <p className="lg-page-sub">
            Créez un avoir total ou partiel sur une facture, générez le PDF et suivez le solde restant.
          </p>
        </div>
        <button type="button" onClick={charger} className="lg-btn-neutral lg-btn-sm" disabled={chargement}>
          <ArrowPathIcon className={`h-4 w-4 ${chargement ? "animate-spin" : ""}`} />
          Rafraîchir
        </button>
      </header>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <CarteKpi titre="Factures" valeur={factures.length} detail="Documents de vente" icone={DocumentTextIcon} />
        <CarteKpi titre="Montant facturé" valeur={fcfa(totaux.facture)} detail="Toutes factures confondues" icone={BanknotesIcon} couleur="accent" />
        <CarteKpi titre="Avoirs émis" valeur={fcfa(totaux.avoir)} detail={`${avoirs.filter((a) => a.statut !== "ANNULE").length} avoir(s) actif(s)`} icone={ReceiptRefundIcon} couleur="rose" />
        <CarteKpi titre="Net facturé" valeur={fcfa(totaux.net)} detail="Factures − avoirs" icone={CheckCircleIcon} couleur="amber" />
      </div>

      <section className="lg-card overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-ink-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="font-display text-base font-extrabold text-ink-900">Factures à créditer</p>
            <p className="text-[13px] text-ink-500">Sélectionnez une facture pour émettre un avoir.</p>
          </div>
          <div className="relative w-full sm:w-72">
            <MagnifyingGlassIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
            <input
              value={recherche}
              onChange={(e) => setRecherche(e.target.value)}
              placeholder="Client, IFU, référence…"
              className="lg-input w-full pl-9"
            />
          </div>
        </div>

        {chargement ? (
          <div className="space-y-3 p-5">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="lg-skeleton h-14 w-full" />
            ))}
          </div>
        ) : facturesFiltrees.length === 0 ? (
          <div className="px-6 py-14 text-center">
            <ReceiptRefundIcon className="mx-auto h-8 w-8 text-ink-300" />
            <p className="mt-3 text-sm font-semibold text-ink-700">Aucune facture trouvée</p>
            <p className="mt-1 text-[13px] text-ink-500">Les factures apparaîtront ici après une vente.</p>
          </div>
        ) : (
          <div className="lg-table-wrap">
            <table className="lg-table w-full min-w-[900px]">
              <thead>
                <tr>
                  <th>Référence</th>
                  <th>Client</th>
                  <th>Date</th>
                  <th className="text-right">Total facture</th>
                  <th className="text-right">Avoirs</th>
                  <th className="text-right">Disponible</th>
                  <th>Statut</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {facturesFiltrees.map((facture) => {
                  const avoirsFacture = Number(facture.montant_avoir_calcule ?? facture.montant_avoir ?? 0);
                  const dispo = Math.max(0, Number(facture.montant_total || 0) - avoirsFacture);
                  const badge = statutFacture(facture);
                  return (
                    <tr key={facture.id}>
                      <td className="lg-td">
                        <p className="font-semibold text-ink-900 tabular">{referenceFacture(facture)}</p>
                        <p className="text-[11px] text-ink-400">Facture #{facture.id}</p>
                      </td>
                      <td className="lg-td">
                        <p className="font-semibold text-ink-800">{nomClient(facture)}</p>
                        <p className="text-[11px] text-ink-400">{facture.clientifu || "IFU non renseigné"}</p>
                      </td>
                      <td className="lg-td text-[12px] text-ink-500">{dateFr(facture.created_at)}</td>
                      <td className="lg-td text-right font-semibold tabular">{fcfa(facture.montant_total)}</td>
                      <td className="lg-td text-right tabular text-rose-600">{fcfa(avoirsFacture)}</td>
                      <td className="lg-td text-right font-bold tabular text-brand-700">{fcfa(dispo)}</td>
                      <td className="lg-td">
                        <span className={`lg-badge ring-1 ring-inset ${badge.classe}`}>{badge.label}</span>
                      </td>
                      <td className="lg-td">
                        <div className="flex justify-end gap-2">
                          <Link
                            to={`/detailvente?id=${facture.vente_id}`}
                            className="lg-btn-neutral lg-btn-xs"
                            title="Voir la facture"
                          >
                            <ArrowTopRightOnSquareIcon className="h-3.5 w-3.5" />
                            Voir
                          </Link>
                          <button
                            type="button"
                            onClick={() => ouvrirCreation(facture)}
                            className="lg-btn-primary lg-btn-xs"
                            disabled={dispo <= 0.009}
                          >
                            <PlusIcon className="h-3.5 w-3.5" />
                            Avoir
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="lg-card overflow-hidden">
        <div className="flex items-center justify-between border-b border-ink-100 px-5 py-4">
          <div>
            <p className="font-display text-base font-extrabold text-ink-900">Avoirs émis</p>
            <p className="text-[13px] text-ink-500">Historique des notes de crédit et PDF téléchargeables.</p>
          </div>
          <span className="lg-badge-brand tabular">{avoirs.length}</span>
        </div>

        {avoirs.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <ReceiptRefundIcon className="mx-auto h-8 w-8 text-ink-300" />
            <p className="mt-3 text-sm font-semibold text-ink-700">Aucun avoir pour le moment</p>
            <p className="mt-1 text-[13px] text-ink-500">Créez un avoir depuis la liste des factures.</p>
          </div>
        ) : (
          <div className="lg-table-wrap">
            <table className="lg-table w-full min-w-[900px]">
              <thead>
                <tr>
                  <th>N° avoir</th>
                  <th>Facture</th>
                  <th>Client</th>
                  <th>Date</th>
                  <th>Motif</th>
                  <th className="text-right">Montant</th>
                  <th>Statut</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {avoirs.map((avoir) => {
                  const badge = badgeAvoir(avoir.statut);
                  return (
                    <tr key={avoir.id} className={avoir.statut === "ANNULE" ? "opacity-60" : ""}>
                      <td className="lg-td font-semibold text-ink-900 tabular">{avoir.numero}</td>
                      <td className="lg-td text-[12px] text-ink-600">#{avoir.facture_id}</td>
                      <td className="lg-td">{nomClient(avoir)}</td>
                      <td className="lg-td text-[12px] text-ink-500">{dateFr(avoir.date_avoir)}</td>
                      <td className="lg-td max-w-[220px] truncate text-[12px] text-ink-600" title={avoir.motif}>
                        {avoir.motif}
                      </td>
                      <td className="lg-td text-right font-bold tabular text-rose-600">{fcfa(avoir.montant_total)}</td>
                      <td className="lg-td">
                        <span className={`lg-badge ring-1 ring-inset ${badge.classe}`}>{badge.label}</span>
                      </td>
                      <td className="lg-td">
                        <div className="flex justify-end gap-2">
                          {avoir.pdf ? (
                            <a
                              href={`${API}${avoir.pdf}`}
                              target="_blank"
                              rel="noreferrer"
                              className="lg-btn-neutral lg-btn-xs"
                            >
                              <ArrowDownTrayIcon className="h-3.5 w-3.5" />
                              PDF
                            </a>
                          ) : null}
                          {avoir.statut !== "ANNULE" ? (
                            <button type="button" onClick={() => annuler(avoir)} className="lg-btn-danger lg-btn-xs">
                              <XMarkIcon className="h-3.5 w-3.5" />
                              Annuler
                            </button>
                          ) : null}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {modalOuvert ? (
        <div className="fixed inset-0 z-[95] overflow-y-auto bg-ink-900/55 p-4 backdrop-blur-sm">
          <div className="mx-auto my-6 w-full max-w-4xl overflow-hidden rounded-3xl bg-white shadow-lift animate-pop-in">
            <div className="flex items-start justify-between gap-4 border-b border-ink-100 bg-brand-deep px-6 py-5 text-white">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-brand-100">Nouvel avoir</p>
                <h2 className="mt-1 font-display text-xl font-extrabold">
                  Facture {factureActive?.reference || referenceFacture(factureActive || {})}
                </h2>
                <p className="mt-1 text-[13px] text-brand-50/90">
                  {factureActive ? nomClient(factureActive) : ""} · Disponible {fcfa(disponible)}
                </p>
              </div>
              <button type="button" onClick={fermerModal} className="rounded-xl p-2 text-white/80 hover:bg-white/10 hover:text-white">
                <XMarkIcon className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={soumettre} className="space-y-5 p-6">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="lg-label">Motif de l'avoir *</label>
                  <input
                    value={motif}
                    onChange={(e) => setMotif(e.target.value)}
                    placeholder="Retour marchandise, erreur de facturation…"
                    className="lg-input mt-1.5 w-full"
                    required
                  />
                </div>
                <div>
                  <label className="lg-label">Format du PDF</label>
                  <select value={format} onChange={(e) => setFormat(e.target.value)} className="lg-input mt-1.5 w-full">
                    <option value="A4">A4 — facture standard</option>
                    <option value="A3">A3 — grand format</option>
                    <option value="Ticket">Ticket 80 mm</option>
                  </select>
                </div>
              </div>

              <div className="rounded-2xl border border-ink-100">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-ink-100 px-4 py-3">
                  <p className="text-sm font-bold text-ink-800">Articles à créditer</p>
                  <button type="button" onClick={toutSelectionner} className="lg-btn-neutral lg-btn-xs">
                    <CheckCircleIcon className="h-3.5 w-3.5" />
                    Tout sélectionner
                  </button>
                </div>

                {chargementLignes ? (
                  <div className="space-y-2 p-4">
                    {Array.from({ length: 3 }).map((_, i) => (
                      <div key={i} className="lg-skeleton h-12 w-full" />
                    ))}
                  </div>
                ) : lignes.length === 0 ? (
                  <div className="px-4 py-8 text-center text-[13px] text-ink-500">
                    Aucune ligne d'article n'est disponible pour cette facture.
                  </div>
                ) : (
                  <div className="max-h-[300px] overflow-auto">
                    <table className="lg-table w-full min-w-[600px]">
                      <thead>
                        <tr>
                          <th className="w-12"> </th>
                          <th>Article</th>
                          <th className="text-right">P.U.</th>
                          <th className="w-28 text-right">Qté à créditer</th>
                          <th className="text-right">Montant</th>
                        </tr>
                      </thead>
                      <tbody>
                        {lignes.map((ligne, index) => (
                          <tr key={ligne.id || index}>
                            <td className="lg-td">
                              <input
                                type="checkbox"
                                checked={!!ligne.coche}
                                onChange={() => basculerLigne(index)}
                                className="h-4 w-4 rounded border-ink-300 text-brand-600 focus:ring-brand-500"
                              />
                            </td>
                            <td className="lg-td">
                              <p className="font-semibold text-ink-800">{ligne.designation}</p>
                              <p className="text-[11px] text-ink-400">
                                Quantité facturée : {ligne.quantite} · TVA {["B", "D"].includes(String(ligne.tax_group).toUpperCase()) ? "18 %" : "exonérée"}
                              </p>
                            </td>
                            <td className="lg-td text-right tabular">{fcfa(ligne.prix_unitaire)}</td>
                            <td className="lg-td text-right">
                              <input
                                type="number"
                                min="0"
                                max={ligne.quantite}
                                step="1"
                                value={ligne.quantiteAvoir}
                                onChange={(e) => changerQuantite(index, e.target.value)}
                                className="lg-input w-24 text-right"
                              />
                            </td>
                            <td className="lg-td text-right font-semibold tabular">
                              {fcfa(
                                Math.min(Number(ligne.quantiteAvoir || 0), Number(ligne.quantite || 0)) *
                                  Number(ligne.prix_unitaire || 0)
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              <div className="grid gap-4 sm:grid-cols-[1fr_260px]">
                <div className="rounded-2xl bg-ink-50/70 p-4 text-[12px] text-ink-600">
                  <p className="flex items-center gap-2 font-semibold text-ink-800">
                    <ExclamationTriangleIcon className="h-4 w-4 text-amber-500" />
                    Contrôles automatiques
                  </p>
                  <ul className="mt-2 space-y-1">
                    <li>• Impossible de créditer plus que le disponible ({fcfa(disponible)}).</li>
                    <li>• Un avoir total passe automatiquement la facture en « soldée par avoir ».</li>
                    <li>• Le PDF est généré et archivé avec un numéro unique AV-AAAA-MM-00001.</li>
                  </ul>
                </div>
                <div className="rounded-2xl border border-ink-100 p-4">
                  <div className="space-y-1.5 text-[12px]">
                    <div className="flex justify-between text-ink-500">
                      <span>Sous-total HT</span>
                      <span className="font-semibold text-ink-800 tabular">{fcfa(totauxAvoir.ht)}</span>
                    </div>
                    <div className="flex justify-between text-ink-500">
                      <span>TVA</span>
                      <span className="font-semibold text-ink-800 tabular">{fcfa(totauxAvoir.tva)}</span>
                    </div>
                    <div className="flex justify-between text-ink-500">
                      <span>AIB</span>
                      <span className="font-semibold text-ink-800 tabular">{fcfa(totauxAvoir.aib)}</span>
                    </div>
                    {totauxAvoir.remise > 0.009 ? (
                      <div className="flex justify-between text-ink-500">
                        <span>Remise facture ({Number(factureActive?.remise || 0)} %)</span>
                        <span className="font-semibold text-rose-600 tabular">− {fcfa(totauxAvoir.remise)}</span>
                      </div>
                    ) : null}
                    <div className="mt-2 flex justify-between border-t border-ink-100 pt-2 text-sm font-extrabold text-rose-600">
                      <span>Total avoir</span>
                      <span className="tabular">{fcfa(totauxAvoir.total)}</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                <button type="button" onClick={fermerModal} className="lg-btn-neutral" disabled={enregistrement}>
                  Annuler
                </button>
                <button type="submit" className="lg-btn-primary" disabled={enregistrement || chargementLignes}>
                  <ReceiptRefundIcon className="h-4 w-4" />
                  {enregistrement ? "Création…" : "Créer l'avoir et le PDF"}
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </div>
  );
}
