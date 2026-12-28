import type { MedusaContainer } from "@medusajs/framework/types"
import { ContainerRegistrationKeys, MedusaError } from "@medusajs/framework/utils"
import { AttributeType } from "@mercurjs/types"

export type AttributeValueRef = { id: string; value_ids?: string[] | null }

const SELECT_TYPES = [AttributeType.SINGLE_SELECT, AttributeType.MULTI_SELECT]

/**
 * Refuses a value row already linked to a product other than `productId`, so a
 * scalar row never sits on two products. Checked at the API layer: the shared
 * workflow steps still allow it. `productId` is null when a product is created.
 * A scoped attribute of another product is left to the workflow's scope check.
 */
export const assertScalarValuesNotOnOtherProduct = async (
  scope: MedusaContainer,
  productId: string | null | undefined,
  refs: AttributeValueRef[],
) => {
  const attributeIds = [...new Set(refs.map((ref) => ref.id))]
  const valueIds = [...new Set(refs.flatMap((ref) => ref.value_ids ?? []))]
  if (!attributeIds.length || !valueIds.length) {
    return
  }

  const query = scope.resolve(ContainerRegistrationKeys.QUERY)
  const { data: attributes } = await query.graph({
    entity: "product_attribute",
    fields: ["id", "name", "type", "product_id", "values.id"],
    filters: { id: attributeIds },
  })
  const { data: rows } = await query.graph({
    entity: "product_attribute_value",
    fields: ["id", "products.id"],
    filters: { id: valueIds },
  })

  const attributeOf = new Map(
    (attributes ?? []).map((attribute: any) => [attribute.id, attribute]),
  )
  const linkedElsewhere = new Set(
    (rows ?? [])
      .filter((row: any) =>
        (row.products ?? []).some((p: any) => p.id !== productId),
      )
      .map((row: any) => row.id as string),
  )

  for (const { id, value_ids } of refs) {
    const attribute = attributeOf.get(id) as any
    if (!attribute || (attribute.product_id && attribute.product_id !== productId)) {
      continue
    }
    const own = new Set((attribute.values ?? []).map((v: any) => v.id as string))
    const foreign = (value_ids ?? []).filter(
      (valueId) => !own.has(valueId) && linkedElsewhere.has(valueId),
    )
    if (foreign.length) {
      // Same wording as validate-scalar-attributes-take-no-value-ids for a scalar attribute.
      throw new MedusaError(
        MedusaError.Types.INVALID_DATA,
        SELECT_TYPES.includes(attribute.type)
          ? `Value(s) ${foreign.join(", ")} do not belong to attribute ${attribute.name}.`
          : `Attribute(s) ${attribute.name} do not accept value_ids.`,
      )
    }
  }
}
