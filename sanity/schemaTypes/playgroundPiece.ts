// Third-party libraries
import { orderRankField } from "@sanity/orderable-document-list";
import { defineField, defineType } from "sanity";

export const playgroundPiece = defineType({
  name: "playgroundPiece",
  title: "Playground piece",
  type: "document",
  fields: [
    // Hidden rank that the Studio's drag-and-drop list writes; new pieces go last
    orderRankField({ type: "playgroundPiece", newItemPosition: "after" }),
    defineField({
      name: "image",
      title: "Image",
      description:
        "The tile image, and the poster when a video is attached. The hotspot sets what stays in view when it is cropped.",
      type: "image",
      options: { hotspot: true },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "video",
      title: "Video",
      description:
        "Optional. Plays muted and looping over the image, which stays as the poster.",
      type: "file",
      options: { accept: "video/*" },
    }),
    defineField({
      name: "orientation",
      title: "Orientation",
      description: "The tile shape: portrait is 4:5, landscape is 3:2.",
      type: "string",
      options: {
        list: [
          { title: "Portrait (4:5)", value: "portrait" },
          { title: "Landscape (3:2)", value: "landscape" },
        ],
        layout: "radio",
      },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "project",
      title: "Project",
      description:
        "The Project this piece belongs to. Its title labels the tile and the tile links to it.",
      type: "reference",
      to: [{ type: "project" }],
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "caption",
      title: "Caption",
      description:
        'Optional. A short line on the Landing while this card is focused or hovered, e.g. "Booking flow, mobile", and the label of the New piece in the expanded Identity card. Without one, the Project\'s title and disciplines show on the Landing.',
      type: "string",
      validation: (rule) =>
        rule
          .max(40)
          .warning("Keep it under 40 characters so it fits on one line."),
    }),
  ],
  preview: {
    select: {
      media: "image",
      project: "project.title",
      orientation: "orientation",
    },
    prepare({ media, project, orientation }) {
      return {
        title: project ?? "No Project",
        subtitle: orientation,
        media,
      };
    },
  },
});
