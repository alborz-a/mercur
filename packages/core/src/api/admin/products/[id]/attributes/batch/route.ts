import {
  AuthenticatedMedusaRequest,
  MedusaResponse,
} from "@medusajs/framework/http"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import { HttpTypes, ProductAttributeBatchInput } from "@mercurjs/types"

import { assertScalarValuesNotOnOtherProduct } from "../../../../../utils/assert-scalar-values-not-on-other-product"
import { createAndLinkProductAttributesToProductWorkflow } from "../../../../../../workflows/product-attribute"
import { productAttributeBatchResponseFields } from "../../../../../utils"
import { AdminBatchProductAttributesType } from "../../../validators"

export const POST = async (
  req: AuthenticatedMedusaRequest<AdminBatchProductAttributesType>,
  res: MedusaResponse<HttpTypes.AdminProductResponse>,
) => {
  const query = req.scope.resolve(ContainerRegistrationKeys.QUERY)
  const productId = req.params.id

  const { add, remove, update, additional_data } =
    req.validatedBody as ProductAttributeBatchInput & {
      additional_data?: Record<string, unknown>
    }

  await assertScalarValuesNotOnOtherProduct(req.scope, productId, [
    ...(add ?? []).flatMap((ref) => ("id" in ref ? [ref] : [])),
    ...(update ?? []).map((ref) => ({
      id: ref.id,
      value_ids: [...(ref.value_ids ?? []), ...(ref.add ?? [])].filter(
        (a): a is string => typeof a === "string",
      ),
    })),
  ])

  await createAndLinkProductAttributesToProductWorkflow(req.scope).run({
    input: { product_id: productId, add, remove, update, additional_data },
  })

  const {
    data: [product],
  } = await query.graph({
    entity: "product",
    fields: productAttributeBatchResponseFields,
    filters: { id: productId },
  })

  res.status(200).json({ product })
}
