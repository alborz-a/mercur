import { createStep, StepResponse } from "@medusajs/framework/workflows-sdk"
import {
  ContainerRegistrationKeys,
  MedusaError,
} from "@medusajs/framework/utils"
import { AttributeType } from "@mercurjs/types"

export type ValidateProductAttributeValueRefsInput = {
  product_id: string
  attribute: {
    id: string
    name: string
    type: AttributeType
    product_id?: string | null
    value_ids: string[]
  }
  value_ids: string[]
}[]

export const validateProductAttributeValueRefsStepId =
  "pa-validate-attribute-value-refs"

export const validateProductAttributeValueRefsStep = createStep(
  validateProductAttributeValueRefsStepId,
  async (refs: ValidateProductAttributeValueRefsInput, { container }) => {
    for (const { product_id, attribute } of refs ?? []) {
      if (attribute.product_id && attribute.product_id !== product_id) {
        throw new MedusaError(
          MedusaError.Types.NOT_FOUND,
          `Product attribute ${attribute.id} not found.`,
        )
      }
    }

    // The attribute's listed values leave out scalar rows, which belong to one product each,
    // so any id not listed is looked up by its own attribute_id.
    const unlisted = (refs ?? []).flatMap(({ attribute, value_ids }) =>
      value_ids.filter((id) => !attribute.value_ids.includes(id)),
    )
    // A scalar row already linked to another product is refused, so one row never sits on two products.
    const query = container.resolve(ContainerRegistrationKeys.QUERY)
    const { data } = unlisted.length
      ? await query.graph({
          entity: "product_attribute_value",
          fields: ["id", "attribute_id", "products.id"],
          filters: { id: Array.from(new Set(unlisted)) },
        })
      : { data: [] }
    const rowOf = new Map(
      ((data ?? []) as {
        id: string
        attribute_id: string
        products?: { id: string }[] | null
      }[]).map((row) => [
        row.id,
        {
          attribute_id: row.attribute_id,
          product_ids: (row.products ?? []).map((p) => p.id),
        },
      ]),
    )

    for (const { product_id, attribute, value_ids } of refs ?? []) {
      const own = new Set(attribute.value_ids)
      const foreign = value_ids.filter((id) => {
        if (own.has(id)) {
          return false
        }
        const row = rowOf.get(id)
        return (
          row?.attribute_id !== attribute.id ||
          row.product_ids.some((linked) => linked !== product_id)
        )
      })
      if (foreign.length) {
        throw new MedusaError(
          MedusaError.Types.INVALID_DATA,
          `Value(s) ${foreign.join(", ")} do not belong to attribute ${attribute.name}.`,
        )
      }
    }

    return new StepResponse(void 0)
  },
)
