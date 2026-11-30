
from django.db import models
from django.conf import settings
from service.models import WasteCategory
from pickup.models import PickupRequest


class ImpactFactor(models.Model):
    category = models.OneToOneField(
        WasteCategory,
        on_delete=models.CASCADE,
        related_name="impact_factor"
    )
    co2_saved_per_kg = models.DecimalField(
        max_digits=10,
        decimal_places=3,
        help_text="Estimated kg of CO2 saved per kg of recycled waste"
    )
    co2_per_tree_year = models.DecimalField(
        max_digits=10,
        decimal_places=3,
        default=21.770,
        help_text="Configurable estimated kg of CO2 absorbed by one tree per year"
    )

    def __str__(self):
        return self.category.name


class ImpactRecord(models.Model):
    pickup = models.OneToOneField(
        PickupRequest,
        on_delete=models.PROTECT,
        related_name="impact_record"
    )
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="impact_records"
    )
    category = models.ForeignKey(
        WasteCategory,
        on_delete=models.PROTECT
    )
    recycled_quantity_kg = models.DecimalField(
        max_digits=10,
        decimal_places=2
    )
    co2_saved_kg = models.DecimalField(
        max_digits=12,
        decimal_places=3
    )
    tree_equivalent = models.DecimalField(
        max_digits=12,
        decimal_places=3,
        default=0
    )
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return f"{self.user} - {self.recycled_quantity_kg} kg"
