import { Button } from "../../../ui/button";

interface TypeWeapons {
  id: number;
  name: string;
}

interface Tiers {
  id: number;
  title: string;
}

interface LoadoutFilterModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (e: React.FormEvent<HTMLFormElement>) => void;
  loading: boolean;
  typeWeapons: TypeWeapons[];
  tiers: Tiers[];
  selectedWeapons: number[];
  selectedTiers: number[];
  handleFilterChange: (id: number, type: "weapon" | "tier") => void;
  handleClearFilters: () => void;
}

export default function LoadoutFilterModal({
  isOpen,
  onClose,
  onSubmit,
  loading,
  typeWeapons,
  tiers,
  selectedWeapons,
  selectedTiers,
  handleFilterChange,
  handleClearFilters,
}: LoadoutFilterModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-1000 flex items-center justify-center bg-black/80">
      <form
        onSubmit={onSubmit}
        className="w-[90%] max-w-xl rounded-xl backdrop-blur-2xl p-3 bg-black/60 sm:p-6"
      >
        <div className="flex flex-row justify-between">
          <h1 className="text-xl font-black mb-3 sm:text-3xl">
            Apply filters for searching
          </h1>

          <button
            type="button"
            onClick={onClose}
            className="hover:cursor-pointer hover:text-amber-400"
          >
            ✕
          </button>
        </div>

        {loading ? (
          <div className="animate-pulse flex flex-col gap-6">
            <div className="h-6 w-64 rounded-md bg-white/20" />
            <div className="h-6 w-40 rounded-md bg-white/20" />
          </div>
        ) : (
          <>
            <div className="mb-6">
              <h2 className="text-md mb-3 sm:text-xl">
                Filter through types of weapons
              </h2>

              <div className="grid grid-cols-4 gap-3">
                {typeWeapons.map((typeWeapon) => (
                  <button
                    key={typeWeapon.id}
                    type="button"
                    onClick={() => handleFilterChange(typeWeapon.id, "weapon")}
                    className={`w-full rounded-lg border-2 p-2 text-left transition hover:cursor-pointer text-[12px] sm:text-md ${
                      selectedWeapons.includes(typeWeapon.id)
                        ? "border-amber-400 bg-amber-400/20 text-amber-400"
                        : "border-gray-400"
                    }`}
                  >
                    {typeWeapon.name}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-col gap-3 mb-6">
              <h2 className="text-xl">Filter through tiers</h2>

              {tiers.map((tier) => (
                <div key={tier.id}>
                  <div className="flex gap-3 items-center">
                    <button
                      type="button"
                      onClick={() => handleFilterChange(tier.id, "tier")}
                      className={`w-full rounded-lg border-2 p-2 text-left transition hover:cursor-pointer ${
                        selectedTiers.includes(tier.id)
                          ? "border-amber-400 bg-amber-400/20 text-amber-400"
                          : "border-gray-400"
                      }`}
                    >
                      {tier.title}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        <Button
          type="button"
          onClick={handleClearFilters}
          className="bg-red-600 w-full mb-3"
          disabled={loading}
        >
          Clear all filters
        </Button>

        <Button type="submit" className="w-full" disabled={loading}>
          Apply filter
        </Button>
      </form>
    </div>
  );
}
