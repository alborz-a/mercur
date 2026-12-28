import { linkProductsToSalesChannelWorkflow } from "@medusajs/core-flows"
import { HttpTypes } from "@medusajs/framework/types"
import {
  AuthenticatedMedusaRequest,
  MedusaResponse,
} from "@medusajs/framework/http"
import { HttpTypes as VendorHttpTypes } from "@mercurjs/types"
import { ContainerRegistrationKeys, MedusaError } from "@medusajs/framework/utils"

import { resolveOfferedRemovals } from "../../../../../workflows/product-edit/steps/check-offered-removals"
import {
  ensureSellerOwnsProduct,
  sellerOwnsProduct,
} from "../../../products/helpers"
import { ensureSalesChannelsAvailable, refetchSalesChannel } from "../../helpers"

export const POST = async (
  req: AuthenticatedMedusaRequest<HttpTypes.AdminBatchLink>,
  res: MedusaResponse<VendorHttpTypes.VendorSalesChannelResponse>
) => {
  const { id } = req.params
  const { add, remove } = req.validatedBody

  const sellerId = req.seller_context!.seller_id

  await ensureSalesChannelsAvailable(req.scope, [id])

  // A product another store also sells is not relinkable, by its maker or
  // anyone else. Runs before ensureSellerOwnsProduct, so a store that does not
  // own the product still gets its 404.
  const productIds = [...new Set([...(add ?? []), ...(remove ?? [])])]
  if (productIds.length) {
    const query = req.scope.resolve(ContainerRegistrationKeys.QUERY)
    const { data: links } = await query.graph({
      entity: "product_seller",
      fields: ["product_id", "seller_id"],
      filters: { product_id: productIds },
    })
    const shared: string[] = []
    for (const product_id of productIds) {
      const otherSellerLinked = links.some(
        (link: { product_id: string | null; seller_id: string | null }) =>
          link.product_id === product_id && link.seller_id !== sellerId
      )
      if (
        otherSellerLinked &&
        (await sellerOwnsProduct(req.scope, sellerId, product_id))
      ) {
        shared.push(product_id)
      }
    }
    if (shared.length) {
      throw new MedusaError(
        MedusaError.Types.NOT_ALLOWED,
        `Product with id: ${shared.join(", ")} is shared with other sellers and can only be relinked by the marketplace operator`
      )
    }
  }

  // A removal is a change too: unchecked, any store could take any product
  // off a channel.
  await ensureSellerOwnsProduct(req.scope, sellerId, [
    ...(add ?? []),
    ...(remove ?? []),
  ])
  // Nor may the maker take it off a channel another store sells it through.
  await resolveOfferedRemovals(req.scope, {
    variants: [],
    products: (remove ?? []).map((product_id) => ({
      product_id,
      requested_by: sellerId,
    })),
  })

  await linkProductsToSalesChannelWorkflow(req.scope).run({
    input: {
      id,
      add,
      remove,
    },
  })

  const sales_channel = await refetchSalesChannel(
    id,
    req.scope,
    req.queryConfig.fields
  )

  res.status(200).json({ sales_channel })
}
