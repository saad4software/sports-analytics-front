import type {FrameModel} from "~/types/FrameModel";
export type VideoDetailsModel = {
    id: number
    original_filename: string
    status: string
    first_team_color: string
    second_team_color: string
    created_at: string
    detail_url: string
    file_url: string
    updated_at: string
    error_message: string
    frames: FrameModel[]
}