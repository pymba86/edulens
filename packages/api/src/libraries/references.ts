import { Queries } from "../deps.js";

export const createReferenceLibrary = (options: { queries: Queries }) => {
  const listPositions = () => options.queries.references.listPositions()
  const listSpecialties = () => options.queries.references.listSpecialties()

  return {
    listPositions,
    listSpecialties,
  }
}
